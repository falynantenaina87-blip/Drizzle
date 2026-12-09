import type { Frame, Layer, Motion, Project } from './project';
export const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function cubicBezier(t: number, points: Motion['bezier']) {
  const [x1,y1,x2,y2] = points;
  const coordinate = (v: number, a: number, b: number) => 3*(1-v)*(1-v)*v*a + 3*(1-v)*v*v*b + v*v*v;
  let lo = 0, hi = 1, u = t;
  for (let i = 0; i < 16; i++) { u = (lo + hi) / 2; if (coordinate(u,x1,x2) < t) lo = u; else hi = u; }
  return coordinate(u,y1,y2);
}
export function ease(t: number, m: Motion) {
  if (t <= 0 || t >= 1) return t;
  if (m.easing === 'linear') return t;
  if (m.easing === 'spring') {
    const damping = clamp(m.damping,.1,1.5), w = Math.sqrt(m.stiffness) * 1.1;
    return damping >= 1 ? 1 - Math.exp(-w*t)*(1+w*t) : 1 - Math.exp(-damping*w*t) * (Math.cos(w*Math.sqrt(1-damping*damping)*t) + damping/Math.sqrt(1-damping*damping)*Math.sin(w*Math.sqrt(1-damping*damping)*t));
  }
  if (m.easing === 'anticipate') return t*t*(3.6*t-2.6);
  if (m.easing === 'bounce') {
    const n = 7.5625, d = 2.75;
    if (t < 1/d) return n*t*t;
    if (t < 2/d) { t -= 1.5/d; return n*t*t+.75; }
    if (t < 2.5/d) { t -= 2.25/d; return n*t*t+.9375; }
    t -= 2.625/d; return n*t*t+.984375;
  }
  return cubicBezier(t, m.easing === 'custom' ? m.bezier : [.25,.1,.25,1]);
}
function color(a: string, b: string, t: number) {
  if (!/^#[0-9a-f]{6}$/i.test(a) || !/^#[0-9a-f]{6}$/i.test(b)) return t < .5 ? a : b;
  return '#' + [1,3,5].map(i => Math.round(clamp(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t),0,255)).toString(16).padStart(2,'0')).join('');
}
export function projectDuration(project: Project) { return Math.max(600, ...project.layers.filter(l=>!l.hidden).map(l=>l.motion.delay+l.motion.duration)); }
export function statePair(project: Project, target: string): [string,string] {
  const index = Math.max(0, project.states.findIndex(s=>s.id===target));
  return [project.states[Math.max(0,index-1)].id, project.states[index].id];
}
export function interpolateLayer(layer: Layer, project: Project, target: string, progress: number, reduced = false): Frame {
  const [a,b] = statePair(project,target), start = layer.frames[a], end = layer.frames[b];
  if (!start || !end) return Object.values(layer.frames)[0];
  const raw = clamp((progress*projectDuration(project)-layer.motion.delay)/layer.motion.duration);
  if (reduced && raw > 0 && raw < 1) return { ...(raw<.5?start:end), opacity: (raw<.5?1-raw*2:(raw-.5)*2) * end.opacity };
  const t = ease(raw,layer.motion), frame = { ...end };
  for (const key of Object.keys(end) as (keyof Frame)[]) {
    if (typeof start[key] === 'number' && typeof end[key] === 'number') (frame as unknown as Record<string,unknown>)[key] = mix(start[key] as number,end[key] as number,t);
  }
  frame.fill = color(start.fill,end.fill,t); frame.fillEnd = color(start.fillEnd,end.fillEnd,t); frame.stroke = color(start.stroke,end.stroke,t);
  frame.corners = start.corners.map((n,i)=>mix(n,end.corners[i],t)) as Frame['corners'];
  frame.opacity = clamp(frame.opacity);
  if (layer.motion.curved) { frame.y += 4*t*(1-t)*layer.motion.bend; }
  return frame;
}
