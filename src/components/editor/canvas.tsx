'use client';
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { BatteryFull, Wifi, Signal, ChevronDown, MoreHorizontal, Heart, Shuffle, SkipBack, SkipForward, Pause, Repeat2, Plus, ArrowRight, Smartphone, ScanLine, MousePointer2, Hand, Square, Circle, Type, ImagePlus, Magnet, Layers2, Sparkles } from 'lucide-react';
import { FORMATS, type Frame, type Layer, type LayerKind, type Project } from '@/domain/project';
import { clamp, interpolateLayer } from '@/domain/motion';
import { IconButton } from './ui';
import { VectorIcon } from './vector-icon';
export const fontFamily = (name: string) => ({ Inter: '"Inter Variable", sans-serif', Manrope: '"Manrope Variable", sans-serif', 'DM Sans': '"DM Sans", sans-serif', 'Space Grotesk': '"Space Grotesk", sans-serif', Lora: 'Lora, serif', System: 'system-ui, sans-serif' }[name] || 'sans-serif');
export function LayerContent({ layer, frame }: { layer: Layer; frame: Frame }) {
  switch(layer.kind) {
    case 'image': return <img draggable={false} src={layer.content} alt="" style={{width:'100%',height:'100%',objectFit:'cover',borderRadius:'inherit'}}/>;
    case 'icon': return <div style={{width:'100%',height:'100%',display:'flex',alignItems:'center',justifyContent:'center',color:frame.fill}}><VectorIcon name={layer.content} size={Math.min(frame.width,frame.height)} strokeWidth={frame.strokeWidth || 1.8}/></div>;
    case 'text': return <div className="canvas-text" style={{fontSize:frame.fontSize,fontWeight:frame.fontWeight,fontFamily:fontFamily(frame.fontFamily),letterSpacing:frame.letterSpacing,textAlign:frame.textAlign,color:frame.fill}}>{layer.content.split('\n').map((line,i)=><div key={i} style={layer.id==='title'&&i===1?{fontSize:14,fontWeight:400,color:'#85817e',marginTop:11,letterSpacing:.2}:undefined}>{line}</div>)}{layer.id==='title'&&<Heart className="track-heart" size={23} strokeWidth={1.4}/>}</div>;
    case 'status': return <div className="phone-status"><b>9:41</b><div><Signal size={19} fill="currentColor"/><Wifi size={18}/><BatteryFull size={25}/></div></div>;
    case 'navigation': return <div className="phone-navigation"><ChevronDown size={24}/><span>EN ÉCOUTE</span><MoreHorizontal size={25}/></div>;
    case 'progress': return <div className="phone-progress"><div className="phone-progress-track"><span/><i/></div><div><span>2:34</span><span>8:09</span></div></div>;
    case 'controls': return <div className="phone-controls"><Shuffle size={20} strokeWidth={1.6}/><SkipBack size={26} fill="currentColor"/><div className="phone-play"><Pause size={28} fill="currentColor"/></div><SkipForward size={26} fill="currentColor"/><Repeat2 size={21} strokeWidth={1.6}/></div>;
    default: return null;
  }
}
export function layerStyle(layer: Layer, f: Frame): CSSProperties {
  const shape = ['rectangle','circle','polygon','line'].includes(layer.kind);
  return {position:'absolute',left:f.x,top:f.y,width:Math.max(1,f.width),height:Math.max(1,f.height),transform:`rotate(${f.rotation}deg) scale(${f.scaleX},${f.scaleY}) skewX(${f.skew}deg)`,opacity:f.opacity,background:shape?(f.gradient?`linear-gradient(135deg, ${f.fill}, ${f.fillEnd})`:f.fill):undefined,borderRadius:layer.kind==='circle'?'50%':f.corners.map(c=>`${Math.max(0,c)}px`).join(' '),border:f.strokeWidth?`${f.strokeWidth}px solid ${f.stroke}`:undefined,boxShadow:f.shadow?`0 ${f.shadow/2}px ${f.shadow*2}px #00000025`:undefined,filter:f.blur?`blur(${f.blur}px)`:undefined,clipPath:layer.kind==='polygon'?'polygon(50% 0, 100% 38%, 82% 100%, 18% 100%, 0 38%)':undefined};
}
interface CanvasProps {
  project: Project; selectedId: string; target: string; progress: number; playing: boolean; reduced: boolean;
  onSelect: (id: string)=>void; onFrame: (id: string, patch: Partial<Frame>)=>void; onCheckpoint: ()=>void;
  onState: (id: string)=>void; onAddState: ()=>void; onAdd: (kind: LayerKind)=>void; onImage: ()=>void;
  onElements?: ()=>void; onDropImage?: (file: File)=>void;
  onSettings: (patch: Partial<Project['settings']>)=>void; tool: 'select'|'hand'; onTool: (tool:'select'|'hand')=>void;
  zoom: number; onZoom: (zoom:number)=>void; preview?: boolean; onTrigger?: ()=>void;
}
export function Canvas({project,selectedId,target,progress,playing,reduced,onSelect,onFrame,onCheckpoint,onState,onAddState,onAdd,onImage,onElements,onDropImage,onSettings,tool,onTool,zoom,onZoom,preview=false,onTrigger}:CanvasProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [size,setSize] = useState({width:800,height:630});
  const [pan,setPan] = useState({x:0,y:0});
  const [guides,setGuides] = useState({x:false,y:false});
  const drag = useRef<{id:string;x:number;y:number;frame:Frame;resize:boolean}|null>(null);
  const panDrag = useRef<{x:number;y:number;initial:{x:number;y:number}}|null>(null);
  const pointers = useRef(new Map<number,{x:number;y:number}>());
  const pinch = useRef<{distance:number;zoom:number;angle:number;rotation:number;rotate:boolean;midpoint:{x:number;y:number};pan:{x:number;y:number}}|null>(null);
  const triggerTimer = useRef<ReturnType<typeof setTimeout>|null>(null);
  const triggerStart = useRef({x:0,y:0});
  const format = FORMATS[project.format];
  const fit = Math.min((size.width-100)/format.width,(size.height-(preview?48:size.width<600?150:134))/format.height,.75);
  const scale = Math.max(.08,fit*zoom/100);
  useEffect(()=>{const element=stage.current;if(!element)return;const observer=new ResizeObserver(entries=>{const r=entries[0].contentRect;setSize({width:r.width,height:r.height});});observer.observe(element);return()=>observer.disconnect();},[]);
  useEffect(()=>{setPan({x:0,y:0});},[project.id]);
  useEffect(()=>{const release=(event:PointerEvent)=>{pointers.current.delete(event.pointerId);if(pointers.current.size<2)pinch.current=null;if(pointers.current.size===0){drag.current=null;panDrag.current=null;setGuides({x:false,y:false});}if(triggerTimer.current){clearTimeout(triggerTimer.current);triggerTimer.current=null;}};window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);return()=>{window.removeEventListener('pointerup',release);window.removeEventListener('pointercancel',release);if(triggerTimer.current)clearTimeout(triggerTimer.current);};},[]);
  useEffect(()=>{const element=stage.current;if(!element)return;const wheel=(e:WheelEvent)=>{if(e.ctrlKey||e.metaKey){e.preventDefault();onZoom(clamp(zoom-e.deltaY*.2,30,220));}else if(tool==='hand'){e.preventDefault();setPan(p=>({x:p.x-e.deltaX,y:p.y-e.deltaY}));}};element.addEventListener('wheel',wheel,{passive:false});return()=>element.removeEventListener('wheel',wheel);},[zoom,onZoom,tool]);
  const startLayer=(e:ReactPointerEvent,layer:Layer,resize=false)=>{
    if(preview||playing||tool==='hand'||layer.locked||pointers.current.size>1)return;
    e.stopPropagation();onSelect(layer.id);onCheckpoint();
    drag.current={id:layer.id,x:e.clientX,y:e.clientY,frame:{...layer.frames[target]},resize};e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveLayer=(e:ReactPointerEvent)=>{
    if(!drag.current||pointers.current.size>1)return;
    const d=drag.current,dx=(e.clientX-d.x)/scale,dy=(e.clientY-d.y)/scale;
    if(d.resize){onFrame(d.id,{width:clamp(d.frame.width+dx,12,10000),height:clamp(d.frame.height+dy,12,10000)});return;}
    let x=d.frame.x+dx,y=d.frame.y+dy,gx=false,gy=false;
    if(project.settings.snapping){
      for(const sx of [0,(format.width-d.frame.width)/2,format.width-d.frame.width])if(Math.abs(x-sx)<7){x=sx;gx=true;break;}
      for(const sy of [0,(format.height-d.frame.height)/2,format.height-d.frame.height])if(Math.abs(y-sy)<7){y=sy;gy=true;break;}
    }
    if((gx&&!guides.x)||(gy&&!guides.y))navigator.vibrate?.(7);
    setGuides({x:gx,y:gy});onFrame(d.id,{x:Math.round(x),y:Math.round(y)});
  };
  const endLayer=()=>{drag.current=null;setGuides({x:false,y:false});};
  const pointerDown=(e:ReactPointerEvent)=>{
    pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(preview){triggerStart.current={x:e.clientX,y:e.clientY};if(project.settings.trigger==='longpress')triggerTimer.current=setTimeout(()=>onTrigger?.(),550);return;}
    if(pointers.current.size===2){const [a,b]=[...pointers.current.values()];const selected=project.layers.find(l=>l.id===selectedId);const rotate=!!drag.current&&!!selected;pinch.current={distance:Math.max(1,Math.hypot(b.x-a.x,b.y-a.y)),zoom,angle:Math.atan2(b.y-a.y,b.x-a.x),rotation:selected?.frames[target]?.rotation??0,rotate,midpoint:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},pan:{...pan}};drag.current=null;}
  };
  const pointerMove=(e:ReactPointerEvent)=>{
    if(pointers.current.has(e.pointerId))pointers.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch.current&&pointers.current.size===2){const[a,b]=[...pointers.current.values()],p=pinch.current;onZoom(clamp(p.zoom*Math.hypot(b.x-a.x,b.y-a.y)/p.distance,30,220));setPan({x:p.pan.x+(a.x+b.x)/2-p.midpoint.x,y:p.pan.y+(a.y+b.y)/2-p.midpoint.y});if(p.rotate)onFrame(selectedId,{rotation:p.rotation+(Math.atan2(b.y-a.y,b.x-a.x)-p.angle)*180/Math.PI});}
    if(panDrag.current&&pointers.current.size===1){const d=panDrag.current;setPan({x:d.initial.x+e.clientX-d.x,y:d.initial.y+e.clientY-d.y});}
  };
  const pointerUp=(e:ReactPointerEvent)=>{
    pointers.current.delete(e.pointerId);if(pointers.current.size<2)pinch.current=null;panDrag.current=null;
    if(triggerTimer.current){clearTimeout(triggerTimer.current);triggerTimer.current=null;}
    if(preview&&project.settings.trigger==='swipe'&&Math.hypot(e.clientX-triggerStart.current.x,e.clientY-triggerStart.current.y)>45)onTrigger?.();
  };
  const visible=project.layers.filter(l=>!l.hidden).toReversed();
  return <div ref={stage} className={`canvas-stage ${tool==='hand'?'tool-hand':''} ${preview?'preview-stage':''}`} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const f=e.dataTransfer.files?.[0];if(f&&f.type.startsWith('image/'))onDropImage?.(f);}} onPointerDownCapture={pointerDown} onPointerMoveCapture={pointerMove} onPointerUpCapture={pointerUp} onPointerCancelCapture={pointerUp} onPointerDown={e=>{if(tool==='hand'||e.button===1){panDrag.current={x:e.clientX,y:e.clientY,initial:pan};e.currentTarget.setPointerCapture(e.pointerId);}}}>
    {!preview&&<><div className="canvas-scene-label"><span className="tiny-dot"/>SCÈNE 01</div><div className="canvas-toolbox" role="toolbar" aria-label="Outils de création"><IconButton label="Sélection (V)" className={tool==='select'?'tool-active':''} onClick={()=>onTool('select')}><MousePointer2 size={17}/></IconButton><IconButton label="Déplacer le canevas (H)" className={tool==='hand'?'tool-active':''} onClick={()=>onTool('hand')}><Hand size={17}/></IconButton><span className="tool-separator"/><IconButton label="Ajouter un rectangle (R)" onClick={()=>onAdd('rectangle')}><Square size={17}/></IconButton><IconButton label="Ajouter un cercle (O)" onClick={()=>onAdd('circle')}><Circle size={17}/></IconButton><IconButton label="Ajouter du texte (T)" onClick={()=>onAdd('text')}><Type size={18}/></IconButton><IconButton label="Bibliothèque d’icônes & éléments" onClick={onElements}><Sparkles size={17}/></IconButton><IconButton label="Atelier d’importation d’images" onClick={onImage}><ImagePlus size={18}/></IconButton></div><div className="canvas-view-tools"><IconButton label="Magnétisme" aria-pressed={project.settings.snapping} className={project.settings.snapping?'subtle-active':''} onClick={()=>onSettings({snapping:!project.settings.snapping})}><Magnet size={16}/></IconButton><IconButton label="Pelure d’oignon" aria-pressed={project.settings.onionSkin} className={project.settings.onionSkin?'subtle-active':''} onClick={()=>onSettings({onionSkin:!project.settings.onionSkin})}><Layers2 size={16}/></IconButton></div></>}
    <div className="artboard-position" style={{width:format.width*scale,height:format.height*scale,transform:`translate(${pan.x}px, ${pan.y+(preview?0:7)}px)`}}>
      {!preview&&<div className="artboard-name"><Smartphone size={11}/><span>Écran principal</span><span>{project.states.find(s=>s.id===target)?.name}</span></div>}
      <div className={`artboard ${project.format==='phone'?'phone-artboard':''}`} style={{width:format.width,height:format.height,transform:`scale(${scale})`,background:project.settings.background}} onClick={()=>{if(preview&&project.settings.trigger==='tap')onTrigger?.();}}>
        {project.settings.onionSkin&&!preview&&target!==project.states[0].id&&<div className="onion-layer" style={{opacity:project.settings.onionOpacity}}>{visible.filter(l=>l.kind!=='rectangle').map(l=><div key={l.id} style={layerStyle(l,l.frames[project.states[0].id])}><LayerContent layer={l} frame={l.frames[project.states[0].id]}/></div>)}</div>}
        {visible.map(layer=>{const frame=interpolateLayer(layer,project,target,progress,reduced),selected=layer.id===selectedId&&!preview&&!playing;return <div key={layer.id} className={`canvas-layer ${selected?'selected-layer':''} ${layer.locked?'locked-layer':''}`} style={layerStyle(layer,frame)} role={layer.locked?undefined:'button'} tabIndex={layer.locked||preview?-1:0} aria-label={`${layer.name}, X ${Math.round(frame.x)}, Y ${Math.round(frame.y)}`} onFocus={()=>{if(!preview&&!layer.locked)onSelect(layer.id);}} onPointerDown={e=>startLayer(e,layer)} onPointerMove={moveLayer} onPointerUp={endLayer} onPointerCancel={endLayer} onKeyDown={e=>{if(e.key==='Enter')onSelect(layer.id);}}><LayerContent layer={layer} frame={frame}/>{selected&&<div className="selection-outline" style={{'--inverse-scale':1/scale} as CSSProperties}><span className="selection-name">{layer.name}</span><i className="handle handle-tl"/><i className="handle handle-tr"/><i className="handle handle-bl"/><button className="handle handle-br" aria-label={`Redimensionner ${layer.name}`} onPointerDown={e=>startLayer(e,layer,true)} onPointerMove={moveLayer} onPointerUp={endLayer}/><span className="selection-size">{Math.round(frame.width)} × {Math.round(frame.height)}</span></div>}</div>;})}
        {project.format==='phone'&&<><div className="phone-island"/><div className="phone-home-indicator"/>{project.id==='aura-music'&&<div className="phone-bottom-label"><span className="lossless-icon">▥</span> AUDIO SANS PERTE</div>}</>}
        {guides.x&&<div className="snap-line snap-x"/>}{guides.y&&<div className="snap-line snap-y"/>}
      </div>
      {!preview&&<div className="artboard-dimensions">{format.width} × {format.height}<span>·</span>{project.format==='phone'?'9:19.5':project.format==='square'?'1:1':project.format==='story'?'9:16':'3:4'}</div>}
    </div>
    {!preview&&<><div className="state-switcher" aria-label="États d’animation">{project.states.map((s,i)=><span key={s.id} className="state-switch-item">{i>0&&<ArrowRight size={12}/>}<button onClick={()=>onState(s.id)} className={target===s.id?'active':''}><span>{String.fromCharCode(65+i)}</span>État {String.fromCharCode(65+i)}</button></span>)}<IconButton label="Ajouter un état" onClick={onAddState}><Plus size={16}/></IconButton></div><div className="canvas-hint"><ScanLine size={12}/><span>Vos idées prennent vie, un état à la fois.</span></div></>}
  </div>;
}
