export type LayerKind = 'image' | 'text' | 'controls' | 'progress' | 'navigation' | 'status' | 'rectangle' | 'circle' | 'polygon' | 'line' | 'icon';
export type Easing = 'smooth' | 'linear' | 'spring' | 'bounce' | 'anticipate' | 'custom';
export type CanvasFormat = 'phone' | 'square' | 'story' | 'tablet';
export type Trigger = 'tap' | 'longpress' | 'swipe' | 'auto' | 'shake';
export interface Frame {
  x: number; y: number; width: number; height: number; rotation: number;
  scaleX: number; scaleY: number; skew: number; opacity: number; fill: string;
  fillEnd: string; gradient: boolean; stroke: string; strokeWidth: number;
  radius: number; corners: [number, number, number, number]; shadow: number; blur: number;
  fontSize: number; fontWeight: number; fontFamily: string; letterSpacing: number;
  textAlign: 'left' | 'center' | 'right';
}
export interface Motion {
  duration: number; delay: number; easing: Easing; bezier: [number, number, number, number];
  stiffness: number; damping: number; curved: boolean; bend: number;
}
export interface Layer {
  id: string; name: string; kind: LayerKind; content: string; hidden: boolean; locked: boolean;
  group?: string; frames: Record<string, Frame>; motion: Motion;
}
export interface Project {
  version: 1; id: string; name: string; updatedAt: string; format: CanvasFormat;
  states: { id: string; name: string }[]; layers: Layer[];
  settings: { loop: 'none' | 'loop' | 'pingpong'; trigger: Trigger; onionSkin: boolean; onionOpacity: number; snapping: boolean; background: string };
}
export interface ProjectRepository {
  list(): Promise<Project[]>;
  get(id: string): Promise<Project | undefined>;
  save(project: Project): Promise<void>;
  remove(id: string): Promise<void>;
}
export const FORMATS: Record<CanvasFormat, { name: string; width: number; height: number }> = {
  phone: { name: 'Téléphone', width: 390, height: 844 },
  square: { name: 'Carré', width: 600, height: 600 },
  story: { name: 'Story', width: 480, height: 854 },
  tablet: { name: 'Tablette', width: 768, height: 1024 },
};
export const DEFAULT_FRAME: Frame = {
  x: 40, y: 180, width: 160, height: 160, rotation: 0, scaleX: 1, scaleY: 1, skew: 0,
  opacity: 1, fill: '#b8a0ef', fillEnd: '#e7dfff', gradient: false, stroke: '#b8a0ef', strokeWidth: 0,
  radius: 20, corners: [20, 20, 20, 20], shadow: 0, blur: 0, fontSize: 28,
  fontWeight: 500, fontFamily: 'Inter', letterSpacing: 0, textAlign: 'left',
};
export const DEFAULT_MOTION: Motion = { duration: 600, delay: 0, easing: 'smooth', bezier: [.25, .1, .25, 1], stiffness: 180, damping: 0.7, curved: false, bend: -90 };
export function makeId(prefix = 'layer') { return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)}`; }
export function createLayer(kind: LayerKind, states: Project['states'], content = '', nameOverride = ''): Layer {
  const names: Record<LayerKind, string> = { image: 'Image importée', text: 'Votre texte', controls: 'Contrôles', progress: 'Progression', navigation: 'Navigation', status: 'Barre système', rectangle: 'Rectangle', circle: 'Cercle', polygon: 'Polygone', line: 'Ligne', icon: 'Icône vectorielle' };
  const frame = { ...DEFAULT_FRAME, ...(kind === 'text' ? { height: 50, width: 260, fill: '#29272d', fontSize: 30 } : {}), ...(kind === 'line' ? { height: 3, radius: 0 } : {}), ...(kind === 'icon' ? { width: 56, height: 56, fill: '#ddeeac', radius: 0 } : {}) };
  return { id: makeId(), name: nameOverride || names[kind], kind, content: content || (kind === 'text' ? 'Une nouvelle idée.' : kind === 'icon' ? 'sparkles' : ''), hidden: false, locked: false, frames: Object.fromEntries(states.map(s => [s.id, structuredClone(frame)])), motion: { ...DEFAULT_MOTION } };
}
export function isProject(value: unknown): value is Project {
  try {
    if (!value || typeof value !== 'object') return false;
    const p = value as Project;
    const text = (v: unknown, max: number) => typeof v === 'string' && v.length > 0 && v.length <= max;
    const number = (v: unknown, min: number, max: number) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
    const hex = (v: unknown) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
    if (p.version !== 1 || !text(p.id,100) || typeof p.name !== 'string' || p.name.length > 160 || typeof p.format !== 'string' || !Object.hasOwn(FORMATS,p.format) || typeof p.updatedAt !== 'string') return false;
    if (!Array.isArray(p.states) || p.states.length < 2 || p.states.length > 16 || !p.states.every(s => s && text(s.id,100) && text(s.name,100)) || new Set(p.states.map(s=>s.id)).size !== p.states.length) return false;
    if (!Array.isArray(p.layers) || p.layers.length > 100 || new Set(p.layers.map(l=>l.id)).size !== p.layers.length) return false;
    const s = p.settings;
    if (!s || !['none','loop','pingpong'].includes(s.loop) || !['tap','longpress','swipe','auto','shake'].includes(s.trigger) || !hex(s.background) || !number(s.onionOpacity,0,1) || typeof s.onionSkin !== 'boolean' || typeof s.snapping !== 'boolean') return false;
    const kinds = ['image','text','controls','progress','navigation','status','rectangle','circle','polygon','line','icon'];
    return p.layers.every(l => {
      if (!l || !text(l.id,100) || typeof l.name !== 'string' || l.name.length > 160 || typeof l.content !== 'string' || !kinds.includes(l.kind) || typeof l.hidden !== 'boolean' || typeof l.locked !== 'boolean') return false;
      if (l.kind === 'image' ? !/^(data:image\/(png|jpeg|jpg|webp|svg\+xml)(;base64,|;utf8,|,)|(?:\/images\/aura-artwork\.jpg$))/.test(l.content) || l.content.length > 20_000_000 : l.content.length > 10000) return false;
      const m = l.motion;
      if (!m || !number(m.duration,50,10000) || !number(m.delay,0,10000) || !['smooth','linear','spring','bounce','anticipate','custom'].includes(m.easing) || !Array.isArray(m.bezier) || m.bezier.length !== 4 || !m.bezier.every(v=>number(v,0,1)) || !number(m.stiffness,1,2000) || !number(m.damping,.01,3) || !number(m.bend,-2000,2000) || typeof m.curved !== 'boolean') return false;
      return l.frames && p.states.every(state => {
        const f = l.frames[state.id];
        return f && ['x','y','rotation','skew'].every(k=>number(f[k as keyof Frame],-100000,100000)) && number(f.width,1,10000) && number(f.height,1,10000) && number(f.scaleX,.01,100) && number(f.scaleY,.01,100) && number(f.opacity,0,1) && number(f.strokeWidth,0,100) && number(f.radius,0,10000) && number(f.shadow,0,200) && number(f.blur,0,200) && number(f.fontSize,1,1000) && number(f.fontWeight,100,900) && number(f.letterSpacing,-100,100) && hex(f.fill) && hex(f.fillEnd) && hex(f.stroke) && typeof f.gradient === 'boolean' && typeof f.fontFamily === 'string' && ['left','center','right'].includes(f.textAlign) && Array.isArray(f.corners) && f.corners.length===4 && f.corners.every(v=>number(v,0,10000));
      });
    });
  } catch { return false; }
}
