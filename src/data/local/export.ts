import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { FORMATS, type Frame, type Project } from '@/domain/project';
import { interpolateLayer, projectDuration } from '@/domain/motion';
import { ICON_PATHS } from '@/domain/icon-paths';

export function download(blob:Blob,name:string) { const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),15000); }
export const fileName=(project:Project)=>project.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const dataUrl=(blob:Blob):Promise<string>=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error('Lecture impossible'));reader.readAsDataURL(blob);});
export async function portableProject(project:Project) {
  const p=structuredClone(project);
  for(const layer of p.layers)if(layer.kind==='image'&&layer.content.startsWith('/')){const response=await fetch(layer.content);if(!response.ok)throw new Error('Image locale introuvable');layer.content=await dataUrl(await response.blob());}
  return p;
}
export async function compressImage(file:File):Promise<string> {
  if(file.size>12*1024*1024)throw new Error('Choisissez une image de moins de 12 Mo.');
  if(!['image/png','image/jpeg','image/webp','image/svg+xml'].includes(file.type))throw new Error('Formats acceptés : PNG, JPG, WebP et SVG.');
  if(file.type==='image/svg+xml'){
    const text=await file.text();
    if(/<script|<foreignObject|\bon\w+\s*=|(?:href|url)\s*=?\s*["'( ]*https?:|<!ENTITY/i.test(text))throw new Error('Ce SVG contient des ressources externes ou des scripts.');
  }
  const src=await dataUrl(file),image=await loadImage(src);
  const ratio=Math.min(1,1200/Math.max(image.width,image.height));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio));
  const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Import non pris en charge.');ctx.drawImage(image,0,0,canvas.width,canvas.height);
  return canvas.toDataURL('image/webp',.88);
}
function loadImage(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Impossible de décoder cette image.'));image.src=src;});}
async function imageMap(project:Project){const map=new Map<string,HTMLImageElement>();await Promise.all(project.layers.filter(l=>l.kind==='image').map(async l=>{try{map.set(l.id,await loadImage(l.content));}catch{/* ignore individual image load failure */}}));return map;}
const fonts:Record<string,string>={Inter:'Inter Variable',Manrope:'Manrope Variable','DM Sans':'DM Sans','Space Grotesk':'Space Grotesk',Lora:'Lora',System:'sans-serif'};
function round(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number|number[]){ctx.beginPath();ctx.roundRect(x,y,Math.max(1,w),Math.max(1,h),Array.isArray(r)?r.map(n=>Math.max(0,n)):Math.max(0,r));}
function line(ctx:CanvasRenderingContext2D,x:number,y:number,x2:number,y2:number,width=2){ctx.beginPath();ctx.lineWidth=width;ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();}
export function renderFrame(ctx:CanvasRenderingContext2D,project:Project,target:string,progress:number,scale:number,images:Map<string,HTMLImageElement>){
  const format=FORMATS[project.format];ctx.save();ctx.scale(scale,scale);ctx.clearRect(0,0,format.width,format.height);ctx.fillStyle=project.settings.background;ctx.fillRect(0,0,format.width,format.height);
  for(const layer of [...project.layers].reverse()){
    if(layer.hidden)continue;const f=interpolateLayer(layer,project,target,progress),w=Math.max(1,f.width),h=Math.max(1,f.height);ctx.save();ctx.globalAlpha=f.opacity;ctx.translate(f.x+w/2,f.y+h/2);ctx.rotate(f.rotation*Math.PI/180);ctx.scale(f.scaleX,f.scaleY);ctx.transform(1,0,Math.tan(f.skew*Math.PI/180),1,0,0);ctx.translate(-w/2,-h/2);ctx.filter=f.blur?`blur(${f.blur}px)`:'none';ctx.shadowColor='#00000025';ctx.shadowBlur=f.shadow*2;ctx.shadowOffsetY=f.shadow/2;ctx.fillStyle=f.fill;ctx.strokeStyle=f.stroke;
    if(f.gradient){const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,f.fill);g.addColorStop(1,f.fillEnd);ctx.fillStyle=g;}
    if(layer.kind==='image'){
      round(ctx,0,0,w,h,f.corners);ctx.save();ctx.clip();const image=images.get(layer.id);if(image){const ratio=Math.max(w/image.width,h/image.height);ctx.drawImage(image,(w-image.width*ratio)/2,(h-image.height*ratio)/2,image.width*ratio,image.height*ratio);}ctx.restore();
    }else if(layer.kind==='text'){
      ctx.textBaseline='top';ctx.textAlign=f.textAlign;layer.content.split('\n').forEach((text,i)=>{const sub=layer.id==='title'&&i===1;ctx.font=`${sub?400:f.fontWeight} ${sub?14:f.fontSize}px "${fonts[f.fontFamily]||'sans-serif'}"`;ctx.fillStyle=sub?'#85817e':f.fill;ctx.fillText(text,f.textAlign==='center'?w/2:f.textAlign==='right'?w:0,sub?48:i*f.fontSize*1.2,w);});
    }else if(layer.kind==='icon'){
      const pathStr=ICON_PATHS[layer.content]||ICON_PATHS['sparkles'];
      const s=Math.min(w,h)/24;
      ctx.save();
      ctx.translate((w-24*s)/2,(h-24*s)/2);
      ctx.scale(s,s);
      ctx.strokeStyle=f.fill;
      ctx.lineWidth=Math.max(1.5,f.strokeWidth||2);
      ctx.lineCap='round';
      ctx.lineJoin='round';
      if(pathStr){const p2d=new Path2D(pathStr);ctx.stroke(p2d);}
      ctx.restore();
    }else if(layer.kind==='rectangle'||layer.kind==='line'){round(ctx,0,0,w,h,f.corners);ctx.fill();}
    else if(layer.kind==='circle'){ctx.beginPath();ctx.ellipse(w/2,h/2,w/2,h/2,0,0,Math.PI*2);ctx.fill();}
    else if(layer.kind==='polygon'){ctx.beginPath();[[.5,0],[1,.38],[.82,1],[.18,1],[0,.38]].forEach(([x,y],i)=>{if(i)ctx.lineTo(x*w,y*h);else ctx.moveTo(x*w,y*h);});ctx.closePath();ctx.fill();}
    else if(layer.kind==='status'){ctx.fillStyle='#252429';ctx.font='600 16px "Inter Variable"';ctx.fillText('9:41',0,18);for(let i=0;i<4;i++)ctx.fillRect(w-79+i*5,17-i*3,3,4+i*3);ctx.strokeStyle='#252429';round(ctx,w-26,5,23,11,3);ctx.stroke();ctx.fillRect(w-23,8,17,5);ctx.fillRect(w-1,8,2,5);ctx.font='14px sans-serif';ctx.fillText('◉',w-53,18);}
    else if(layer.kind==='navigation'){ctx.strokeStyle='#29272b';line(ctx,1,9,10,17);line(ctx,10,17,19,9);ctx.font='500 11px "Inter Variable"';ctx.fillStyle='#66615e';ctx.textAlign='center';ctx.fillText('EN ÉCOUTE',w/2,18);ctx.font='700 22px sans-serif';ctx.fillText('···',w-10,19);}
    else if(layer.kind==='progress'){ctx.fillStyle='#dcd9d2';round(ctx,0,0,w,3,2);ctx.fill();ctx.fillStyle='#777266';round(ctx,0,0,w*.315,3,2);ctx.fill();ctx.beginPath();ctx.arc(w*.315,1.5,4,0,7);ctx.fill();ctx.font='11px "Inter Variable"';ctx.fillStyle='#8c8782';ctx.fillText('2:34',0,27);ctx.textAlign='right';ctx.fillText('8:09',w,27);}
    else if(layer.kind==='controls'){ctx.fillStyle='#29272b';ctx.strokeStyle='#29272b';ctx.beginPath();ctx.arc(w/2,h/2,35,0,7);ctx.fill();ctx.fillStyle='#f4f2ed';round(ctx,w/2-8,h/2-11,5,22,1);ctx.fill();round(ctx,w/2+3,h/2-11,5,22,1);ctx.fill();ctx.fillStyle='#29272b';for(const direction of [-1,1]){const x=w/2+direction*83;ctx.beginPath();ctx.moveTo(x-direction*7,h/2-10);ctx.lineTo(x+direction*7,h/2);ctx.lineTo(x-direction*7,h/2+10);ctx.closePath();ctx.fill();ctx.fillRect(x+direction*9,h/2-10,3,20);}ctx.font='25px sans-serif';ctx.fillStyle='#85817e';ctx.fillText('⤨',0,h/2+8);ctx.fillText('↻',w-22,h/2+8);}
    if(f.strokeWidth){ctx.lineWidth=f.strokeWidth;ctx.strokeStyle=f.stroke;round(ctx,0,0,w,h,f.corners);ctx.stroke();}ctx.restore();
  }
  if(project.format==='phone'){ctx.fillStyle='#28272b';round(ctx,format.width/2-42,12,84,22,14);ctx.fill();round(ctx,format.width/2-61,format.height-15,122,5,4);ctx.fill();if(project.id==='aura-music'){ctx.font='9px "Inter Variable"';ctx.textAlign='center';ctx.fillStyle='#9b958d';ctx.fillText('▥  AUDIO SANS PERTE',format.width/2,782);}}
  ctx.restore();
}
export async function exportGIF(project:Project,target:string,scale:number,fps:number,onProgress:(p:number)=>void):Promise<Blob>{
  await document.fonts.ready;const images=await imageMap(project),format=FORMATS[project.format],canvas=document.createElement('canvas');canvas.width=Math.round(format.width*scale);canvas.height=Math.round(format.height*scale);const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('Rendu Canvas indisponible.');
  const gif=GIFEncoder(),duration=projectDuration(project),ping=project.settings.loop==='pingpong';const count=Math.min(240,Math.max(2,Math.ceil(duration/1000*fps)))*(ping?2:1);
  for(let i=0;i<count;i++){let p=i/(count-1);if(ping)p=p<.5?p*2:(1-p)*2;renderFrame(ctx,project,target,p,scale,images);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;const palette=quantize(pixels,256);gif.writeFrame(applyPalette(pixels,palette),canvas.width,canvas.height,{palette,delay:duration*(ping?2:1)/count,repeat:project.settings.loop==='none'?-1:0});onProgress((i+1)/count);await new Promise(r=>setTimeout(r,0));}gif.finish();return new Blob([Uint8Array.from(gif.bytes()).buffer],{type:'image/gif'});
}
export async function exportVideo(project:Project,target:string,scale:number,onProgress:(p:number)=>void):Promise<{blob:Blob;extension:string}>{
  if(typeof MediaRecorder==='undefined')throw new Error('L’export vidéo n’est pas disponible dans ce navigateur. Utilisez le GIF.');
  const mime=['video/mp4;codecs=avc1.42001E','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));if(!mime)throw new Error('Aucun encodeur vidéo disponible. Utilisez le GIF.');
  await document.fonts.ready;const images=await imageMap(project),format=FORMATS[project.format],canvas=document.createElement('canvas');canvas.width=Math.round(format.width*scale/2)*2;canvas.height=Math.round(format.height*scale/2)*2;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Rendu Canvas indisponible.');const stream=canvas.captureStream(30),recorder=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:4_000_000});const chunks:Blob[]=[];
  const result=new Promise<Blob>((resolve,reject)=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());resolve(new Blob(chunks,{type:mime}));};recorder.onerror=()=>{stream.getTracks().forEach(t=>t.stop());reject(new Error('L’encodage vidéo a échoué.'));};});
  renderFrame(ctx,project,target,0,scale,images);recorder.start();const start=performance.now(),duration=projectDuration(project);
  await new Promise<void>(resolve=>{function tick(now:number){const p=Math.min(1,(now-start)/duration);renderFrame(ctx!,project,target,p,scale,images);onProgress(p);if(p<1)requestAnimationFrame(tick);else setTimeout(resolve,120);}requestAnimationFrame(tick);});recorder.stop();return {blob:await result,extension:mime.startsWith('video/mp4')?'mp4':'webm'};
}
export async function exportPNG(project:Project,target:string):Promise<Blob>{const images=await imageMap(project),f=FORMATS[project.format],canvas=document.createElement('canvas');canvas.width=f.width;canvas.height=f.height;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Rendu indisponible.');renderFrame(ctx,project,target,1,1,images);return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Export impossible.')),'image/png'));}

const kotlinString=(text:string)=>JSON.stringify(text).replace(/\$/g,'\\$');
const float=(n:number)=>`${Number(n.toFixed(3))}f`;
const kotlinColor=(hex:string)=>/^#[0-9a-f]{6}$/i.test(hex)?`Color(0xFF${hex.slice(1).toUpperCase()})`:'Color.Transparent';
export function generateCompose(project:Project):string {
  const fmt=FORMATS[project.format];
  const layers=[...project.layers].reverse().filter(l=>!l.hidden).map((l,index)=>{
    const frames=project.states.map(s=>l.frames[s.id]);
    const easing=l.motion.easing==='linear'?'LinearEasing':l.motion.easing==='bounce'?'Easing { android.view.animation.BounceInterpolator().getInterpolation(it) }':l.motion.easing==='anticipate'?'Easing { android.view.animation.AnticipateInterpolator().getInterpolation(it) }':`CubicBezierEasing(${(l.motion.easing==='custom'?l.motion.bezier:[.25,.1,.25,1]).map(float).join(', ')})`;
    const spec=l.motion.easing==='spring'?`spring<Float>(dampingRatio = ${float(l.motion.damping)}, stiffness = ${float(l.motion.stiffness)})`:`tween<Float>(${l.motion.duration}, delayMillis = ${l.motion.delay}, easing = ${easing})`;
    const property=(key:keyof Frame,name:string)=>`        val ${name} by transition.animateFloat(transitionSpec = { ${spec} }, label = ${kotlinString(l.id+'-'+name)}) { s -> listOf(${frames.map(f=>float(f[key] as number)).join(', ')})[s] }`;
    let content='';
    if(l.kind==='image')content=`bitmaps[${kotlinString(l.id)}]?.let { Image(it, contentDescription = ${kotlinString(l.name)}, modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }`;
    else if(l.kind==='icon')content=`Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Icon(painterResource(id = R.drawable.ic_${l.content.replace(/[^a-zA-Z0-9_]/g,'_')}), contentDescription = ${kotlinString(l.name)}, tint = color, modifier = Modifier.size(w.dp)) }`;
    else if(l.kind==='text')content=`Text(${kotlinString(l.content)}, color = color, fontSize = fontSize.sp, fontWeight = FontWeight(${frames.at(-1)!.fontWeight}), modifier = Modifier.fillMaxSize())`;
    else if(l.kind==='progress')content=`Column(Modifier.fillMaxSize()) { Box(Modifier.fillMaxWidth().height(3.dp).background(Color(0xFFDCD9D2))) { Box(Modifier.fillMaxWidth(0.315f).height(3.dp).background(Color(0xFF777266))) }; Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text("2:34", fontSize = 11.sp); Text("8:09", fontSize = 11.sp) } }`;
    else if(l.kind==='controls')content=`Row(Modifier.fillMaxSize(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) { Text("⤨"); Text("◀"); Box(Modifier.size(70.dp).background(Color(0xFF29272B), CircleShape), contentAlignment = Alignment.Center) { Text("Ⅱ", color = Color.White, fontSize = 28.sp) }; Text("▶"); Text("↻") }`;
    else if(l.kind==='navigation')content=`Row(Modifier.fillMaxSize(), horizontalArrangement = Arrangement.SpaceBetween) { Text("⌄"); Text("EN ÉCOUTE", fontSize = 11.sp); Text("···") }`;
    else if(l.kind==='status')content=`Row(Modifier.fillMaxSize(), horizontalArrangement = Arrangement.SpaceBetween) { Text("9:41", fontSize = 16.sp); Text("▂▄▆ ▰", fontSize = 16.sp) }`;
    const isShape=['circle','rectangle','line','polygon'].includes(l.kind),shape=l.kind==='circle'?'CircleShape':'RoundedCornerShape(radius.dp)';
    return `    // ${l.name.replace(/[\r\n]/g,' ')} — same stable ID across ${project.states.length} states\n    run {\n${[property('x','x'),property('y','y'),property('width','w'),property('height','h'),property('rotation','rotation'),property('scaleX','sx'),property('scaleY','sy'),property('opacity','opacity'),property('radius','radius'),property('fontSize','fontSize')].join('\n')}\n        val color by transition.animateColor(transitionSpec = { tween(${l.motion.duration}, ${l.motion.delay}) }, label = "color-${index}") { s -> listOf(${frames.map(f=>kotlinColor(f.fill)).join(', ')})[s] }\n        Box(Modifier.offset(x.dp, y.dp).size(w.dp, h.dp).graphicsLayer { rotationZ = rotation; alpha = opacity; scaleX = sx; scaleY = sy }.clip(${shape})${isShape?'.background(color)':''}.semantics { contentDescription = ${kotlinString(l.name)} }) {\n            ${content}\n        }\n    }`;
  }).join('\n');
  return `// Generated locally by Frame — ${project.name.replace(/[\r\n]/g,' ')}\n// Requires Jetpack Compose animation, foundation, UI and Material 3.\n// Pass a state index (0..${project.states.length-1}). Supply local decoded image resources in bitmaps.\n// This geometry export covers position, size, rotation, scale, opacity, color and timing.\n// Custom fonts, blur, skew, curved paths and independent corners remain available in the JSON project.\n// Spring specs use native physics; delayed spring orchestration must be added by the host.\npackage com.example.frameprototype\n\nimport androidx.compose.animation.animateColor\nimport androidx.compose.animation.core.*\nimport androidx.compose.foundation.Image\nimport androidx.compose.foundation.background\nimport androidx.compose.foundation.layout.*\nimport androidx.compose.foundation.shape.*\nimport androidx.compose.material3.Text\nimport androidx.compose.runtime.*\nimport androidx.compose.ui.Alignment\nimport androidx.compose.ui.Modifier\nimport androidx.compose.ui.draw.clip\nimport androidx.compose.ui.graphics.*\nimport androidx.compose.ui.layout.ContentScale\nimport androidx.compose.ui.semantics.*\nimport androidx.compose.ui.text.font.FontWeight\nimport androidx.compose.ui.unit.*\n\n@Composable\nfun FramePrototype(state: Int, bitmaps: Map<String, ImageBitmap> = emptyMap()) {\n    val transition = updateTransition(state.coerceIn(0, ${project.states.length-1}), label = "Frame prototype")\n    Box(Modifier.size(${fmt.width}.dp, ${fmt.height}.dp).background(${kotlinColor(project.settings.background)})) {\n${layers}\n    }\n}\n`;
}
