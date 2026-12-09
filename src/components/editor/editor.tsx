'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Undo2, Redo2, ChevronDown, ChevronRight, Play, Pause, ArrowUpRight, Check, CloudOff, HardDrive, Maximize2, Minimize2, Minus, Plus, Smartphone, Square, RectangleVertical, Tablet, Layers, SlidersHorizontal, Sparkles, X, MousePointer2, ImagePlus, Type, Circle, Triangle, MoveRight, Info, CheckCheck, PanelLeftClose, Pencil, LoaderCircle, WifiOff, ShieldCheck, Keyboard, Download } from 'lucide-react';
import { FORMATS, createLayer, isProject, makeId, type CanvasFormat, type Frame, type Layer, type LayerKind, type Motion, type Project } from '@/domain/project';
import { clamp, projectDuration } from '@/domain/motion';
import { localRepository } from '@/data/local/project-repository';
import { compressImage } from '@/data/local/export';
import { useProject } from './use-project';
import { Canvas } from './canvas';
import { Sidebar } from './sidebar';
import { Inspector } from './inspector';
import { Timeline } from './timeline';
import { ExportDialog, ProjectsDialog, SettingsDialog, HelpDialog } from './dialogs';
import { ElementsDialog } from './elements-dialog';
import { ImageImportDialog } from './image-import-dialog';
import { SHAPE_PRESETS, UI_PRESETS } from '@/domain/elements';
import { FrameLogo, IconButton, Modal } from './ui';

type Dialog='projects'|'export'|'settings'|'help'|'preview'|'add'|'elements'|'image'|null;
interface InstallEvent extends Event { prompt:()=>Promise<void>; userChoice:Promise<{outcome:string}>; }
export default function Editor() {
  const {project,ready,saveStatus,apply,checkpoint,undo,redo,open,save,canUndo,canRedo}=useProject();
  const [selectedId,setSelectedId]=useState('artwork'),[selection,setSelection]=useState<string[]>(['artwork']),[target,setTarget]=useState('b');
  const [progress,setProgress]=useState(1),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1),[zoom,setZoom]=useState(100),[tool,setTool]=useState<'select'|'hand'>('select');
  const [tab,setTab]=useState<'design'|'animation'>('animation'),[dialog,setDialog]=useState<Dialog>(null),[toast,setToast]=useState(''),[collapsed,setCollapsed]=useState(false),[fullScreen,setFullScreen]=useState(false);
  const [mobilePanel,setMobilePanel]=useState<'layers'|'design'|'animation'|null>(null),[theme,setTheme]=useState<'dark'|'light'>('dark'),[contrast,setContrast]=useState(false),[reduceMotion,setReduceMotion]=useState(false),[systemReduced,setSystemReduced]=useState(false),[offlineReady,setOfflineReady]=useState(false),[renaming,setRenaming]=useState(false);
  const imageInput=useRef<HTMLInputElement>(null),projectInput=useRef<HTMLInputElement>(null),replaceImage=useRef(false),progressRef=useRef(progress),toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null),installEvent=useRef<InstallEvent|null>(null);
  const selected=project.layers.find(l=>l.id===selectedId),total=projectDuration(project);
  progressRef.current=progress;
  const notify=useCallback((message:string)=>{setToast(message);if(toastTimer.current)clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),4500);},[]);
  const closeDialog=useCallback(()=>setDialog(null),[]);
  const select=useCallback((id:string,additive=false)=>{setSelectedId(id);setSelection(previous=>additive?(previous.includes(id)?previous.filter(p=>p!==id):[...previous,id]):[id]);},[]);
  const settings=useCallback((patch:Partial<Project['settings']>)=>apply(p=>{Object.assign(p.settings,patch);}),[apply]);
  const setFrame=useCallback((id:string,patch:Partial<Frame>,record=false)=>{
    apply(p=>{const layer=p.layers.find(l=>l.id===id);if(!layer||layer.locked)return;const old=layer.frames[target];if(!old)return;
      if(layer.group&&!layer.group.startsWith('component:')&&(patch.x!==undefined||patch.y!==undefined)){const dx=(patch.x??old.x)-old.x,dy=(patch.y??old.y)-old.y;p.layers.filter(l=>l.group===layer.group&&l.id!==id&&!l.locked).forEach(l=>{l.frames[target].x+=dx;l.frames[target].y+=dy;});}
      Object.assign(layer.frames[target],patch);
    },record);
  },[apply,target]);
  const motion=useCallback((id:string,patch:Partial<Motion>,record=true)=>apply(p=>{const layer=p.layers.find(l=>l.id===id);if(layer)Object.assign(layer.motion,patch);},record),[apply]);
  const patchLayer=useCallback((id:string,patch:Partial<Layer>)=>apply(p=>{const l=p.layers.find(l=>l.id===id);if(l)Object.assign(l,patch);}),[apply]);
  const changeState=useCallback((id:string)=>{setPlaying(false);setTarget(id);setProgress(1);},[]);
  const addState=useCallback(()=>{if(project.states.length>=16){notify('16 états maximum par projet.');return;}const id=makeId('state'),source=target;apply(p=>{p.states.push({id,name:`Variation ${String.fromCharCode(65+p.states.length)}`});p.layers.forEach(l=>{l.frames[id]=structuredClone(l.frames[source]??Object.values(l.frames)[0]);});});setTarget(id);setProgress(1);setPlaying(false);notify('Nouvel état créé à partir de l’état actuel.');},[apply,project.states.length,target,notify]);
  const addLayer=useCallback((kind:LayerKind,content='')=>{if(project.layers.length>=100){notify('100 calques maximum par projet.');return;}const layer=createLayer(kind,project.states,content);apply(p=>{p.layers.unshift(layer);});select(layer.id);setTab('design');setProgress(1);setPlaying(false);setDialog(null);notify(`${layer.name} ajouté${kind==='image'?'e':''} au canevas.`);},[project.layers.length,project.states,apply,select,notify]);
  const addIcon=useCallback((iconId:string,iconName:string)=>{
    if(project.layers.length>=100){notify('100 calques maximum par projet.');return;}
    const layer=createLayer('icon',project.states,iconId,iconName);
    const canvasFormat=FORMATS[project.format];
    const cx=Math.round(canvasFormat.width/2-28),cy=Math.round(canvasFormat.height/2-28);
    Object.values(layer.frames).forEach(f=>{f.x=cx;f.y=cy;f.width=56;f.height=56;f.fill='#ddeeac';});
    apply(p=>{p.layers.unshift(layer);});
    select(layer.id);setTab('design');setProgress(1);setPlaying(false);setDialog(null);
    notify(`Icône « ${iconName} » ajoutée au canevas.`);
  },[project.layers.length,project.states,project.format,apply,select,notify]);
  const addShapePreset=useCallback((preset:typeof SHAPE_PRESETS[number])=>{
    if(project.layers.length>=100){notify('100 calques maximum par projet.');return;}
    const layer=createLayer(preset.kind as LayerKind,project.states,preset.name,preset.name);
    const canvasFormat=FORMATS[project.format];
    const cx=Math.round(canvasFormat.width/2-preset.width/2),cy=Math.round(canvasFormat.height/2-preset.height/2);
    Object.values(layer.frames).forEach(f=>{
      f.x=cx;f.y=cy;f.width=preset.width;f.height=preset.height;f.fill=preset.fill;
      if(preset.fillEnd)f.fillEnd=preset.fillEnd;if(preset.gradient)f.gradient=preset.gradient;
      if(preset.stroke)f.stroke=preset.stroke;if(preset.strokeWidth)f.strokeWidth=preset.strokeWidth;
      if(preset.radius!==undefined){f.radius=preset.radius;f.corners=[preset.radius,preset.radius,preset.radius,preset.radius];}
    });
    apply(p=>{p.layers.unshift(layer);});
    select(layer.id);setTab('design');setProgress(1);setPlaying(false);setDialog(null);
    notify(`Élément « ${preset.name} » ajouté.`);
  },[project.layers.length,project.states,project.format,apply,select,notify]);
  const addUIPreset=useCallback((preset:typeof UI_PRESETS[number])=>{
    if(project.layers.length+preset.items.length>100){notify('Nombre limite de calques atteint.');return;}
    const groupId=makeId('group'),canvasFormat=FORMATS[project.format];
    const baseWidth=preset.items[0]?.width||200,baseHeight=preset.items[0]?.height||50;
    const cx=Math.round(canvasFormat.width/2-baseWidth/2),cy=Math.round(canvasFormat.height/2-baseHeight/2);
    const newLayers:Layer[]=[];
    preset.items.forEach((itemRaw,index)=>{
      const item=itemRaw as Record<string,any>;
      const layer=createLayer(item.kind as LayerKind,project.states,item.content||item.name,item.name);
      layer.group=groupId;
      const itemCx=cx+Math.round((baseWidth-item.width)/2);
      const itemCy=cy+(index===0?0:Math.round((baseHeight-item.height)/2));
      Object.values(layer.frames).forEach(f=>{
        f.x=itemCx;f.y=itemCy;f.width=item.width;f.height=item.height;
        if(item.fill)f.fill=item.fill;if(item.radius!==undefined){f.radius=item.radius;f.corners=[item.radius,item.radius,item.radius,item.radius];}
        if(item.stroke)f.stroke=item.stroke;if(item.strokeWidth)f.strokeWidth=item.strokeWidth;
        if(item.fontSize)f.fontSize=item.fontSize;if(item.fontWeight)f.fontWeight=item.fontWeight;
        if(item.textAlign)f.textAlign=item.textAlign as Frame['textAlign'];
      });
      newLayers.push(layer);
    });
    apply(p=>{p.layers.unshift(...newLayers);});
    if(newLayers[0])select(newLayers[0].id);
    setTab('design');setProgress(1);setPlaying(false);setDialog(null);
    notify(`Composant « ${preset.name} » ajouté.`);
  },[project.layers.length,project.states,project.format,apply,select,notify]);
  const importImageContent=useCallback((content:string,replace=false)=>{
    if(replace&&selected?.kind==='image'){patchLayer(selected.id,{content});notify('Image remplacée dans tous les états.');}
    else{addLayer('image',content);}
    setDialog(null);
  },[selected,patchLayer,notify,addLayer]);
  const handleDropImage=useCallback(async(file:File)=>{
    try{
      const content=await compressImage(file);
      if(selected&&selected.kind==='image'){patchLayer(selected.id,{content});notify('Image glissée et remplacée sur le calque actif.');}
      else{addLayer('image',content);}
    }catch(e){notify((e as Error).message);}
  },[selected,patchLayer,notify,addLayer]);
  const duplicate=useCallback(()=>{if(!selected)return;const copy=structuredClone(selected);copy.id=makeId();copy.name+=' · copie';copy.locked=false;Object.values(copy.frames).forEach(f=>{f.x+=18;f.y+=18;});apply(p=>{p.layers.unshift(copy);});select(copy.id);notify('Calque dupliqué dans tous les états.');},[selected,apply,select,notify]);
  const remove=useCallback(()=>{if(!selected||selected.locked){notify('Déverrouillez ce calque pour le supprimer.');return;}apply(p=>{p.layers=p.layers.filter(l=>!selection.includes(l.id)||l.locked);});select('');},[selected,selection,apply,select,notify]);
  const reorder=useCallback((from:string,to:string)=>apply(p=>{const a=p.layers.findIndex(l=>l.id===from),b=p.layers.findIndex(l=>l.id===to);if(a<0||b<0)return;const [layer]=p.layers.splice(a,1);p.layers.splice(b,0,layer);}),[apply]);
  const stagger=useCallback(()=>{apply(p=>{p.layers.filter(l=>!l.locked).forEach((l,i)=>{l.motion.delay=i*60;});});notify('Cascade appliquée : 60 ms entre chaque calque.');},[apply,notify]);
  const createComponent=useCallback(()=>{if(!selected)return;apply(p=>{const l=p.layers.find(l=>l.id===selectedId)!;l.group=`component:${l.id}`;});notify('Composant créé avec ses variantes. Retrouvez-le dans Composants.');},[selected,selectedId,apply,notify]);
  const insertComponent=useCallback((id:string)=>{const source=project.layers.find(l=>l.id===id);if(!source)return;const layer=structuredClone(source);layer.id=makeId();layer.name+=' · instance';Object.values(layer.frames).forEach(f=>{f.x+=20;f.y+=20;});apply(p=>p.layers.unshift(layer));select(layer.id);notify('Instance ajoutée avec toutes ses variantes.');},[project.layers,apply,select,notify]);
  const group=useCallback(()=>{if(selection.length<2)return;const id=makeId('group');apply(p=>p.layers.filter(l=>selection.includes(l.id)).forEach(l=>{l.group=id;}));notify(`${selection.length} calques groupés. Ils se déplacent ensemble.`);},[selection,apply,notify]);
  const startPlayback=useCallback((reset=false)=>{if(target===project.states[0].id)setTarget(project.states[1].id);const p=reset||progressRef.current>=.999?0:progressRef.current;progressRef.current=p;setProgress(p);setPlaying(true);},[target,project.states]);
  const togglePlayback=useCallback(()=>{if(playing)setPlaying(false);else startPlayback();},[playing,startPlayback]);
  const seek=useCallback((p:number)=>{setPlaying(false);if(target===project.states[0].id)setTarget(project.states[1].id);setProgress(p);},[target,project.states]);
  useEffect(()=>{
    if(!playing)return;let raf=0;const duration=systemReduced||reduceMotion?Math.min(total,250):total;const started=performance.now()-progressRef.current*duration/speed;
    const tick=(now:number)=>{const t=(now-started)/duration*speed;if(project.settings.loop==='none'&&t>=1){setProgress(1);setPlaying(false);return;}const cycle=Math.floor(t),fraction=t-cycle;setProgress(project.settings.loop==='pingpong'&&cycle%2===1?1-fraction:fraction);raf=requestAnimationFrame(tick);};raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf);
  },[playing,speed,total,project.settings.loop,systemReduced,reduceMotion]);
  useEffect(()=>{if(!project.states.some(s=>s.id===target))setTarget(project.states[1].id);if(!project.layers.some(l=>l.id===selectedId))select(project.layers.find(l=>!l.locked)?.id??'');},[project.id,project.states,project.layers,target,selectedId,select]);
  const openProject=useCallback((p:Project)=>{open(p);select(p.layers.find(l=>!l.locked)?.id??'');setTarget(p.states[1].id);setProgress(1);setPlaying(false);setDialog(null);setZoom(100);notify(`« ${p.name} » ouvert.`);},[open,select,notify]);
  const handleImage=async(file?:File)=>{if(!file)return;try{const content=await compressImage(file);if(replaceImage.current&&selected?.kind==='image'){patchLayer(selected.id,{content});notify('Image remplacée dans tous les états.');}else addLayer('image',content);}catch(e){notify((e as Error).message);}finally{if(imageInput.current)imageInput.current.value='';}};
  const chooseImage=(replace=false)=>{replaceImage.current=replace;imageInput.current?.click();};
  const importProject=async(file?:File)=>{if(!file)return;try{if(file.size>25*1024*1024)throw new Error('Le projet doit peser moins de 25 Mo.');const p:unknown=JSON.parse(await file.text());if(!isProject(p))throw new Error('Ce fichier n’est pas un projet Frame valide.');    if(p.layers.some(l=>l.kind==='image'&&!/^(data:image\/(png|jpeg|jpg|webp|svg\+xml)(;base64,|;utf8,|,)|(?:\/images\/aura-artwork\.jpg$))/.test(l.content)))throw new Error('Les images doivent être intégrées au projet, sans liens externes.');p.id=makeId('import');p.updatedAt=new Date().toISOString();await localRepository.save(p);openProject(p);notify('Projet importé avec ses images et ses états.');}catch(e){notify((e as Error).message);}finally{if(projectInput.current)projectInput.current.value='';}};
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');setSystemReduced(media.matches);const listener=()=>setSystemReduced(media.matches);media.addEventListener('change',listener);
    try{setTheme(localStorage.getItem('frame-theme')==='light'?'light':'dark');setContrast(localStorage.getItem('frame-contrast')==='true');setReduceMotion(localStorage.getItem('frame-reduce')==='true');}catch{}
    const install=(e:Event)=>{e.preventDefault();installEvent.current=e as InstallEvent;};window.addEventListener('beforeinstallprompt',install);
    return()=>{media.removeEventListener('change',listener);window.removeEventListener('beforeinstallprompt',install);};
  },[]);
  useEffect(()=>{
    const handlePaste=(e:ClipboardEvent)=>{
      if((e.target as HTMLElement).closest('input,textarea,select,[contenteditable="true"]'))return;
      const items=e.clipboardData?.items;if(!items)return;
      for(let i=0;i<items.length;i++){
        if(items[i].type.startsWith('image/')){
          const file=items[i].getAsFile();
          if(file){e.preventDefault();void handleDropImage(file);return;}
        }
      }
    };
    window.addEventListener('paste',handlePaste);
    return()=>window.removeEventListener('paste',handlePaste);
  },[handleDropImage]);
  useEffect(()=>{
    if(!('serviceWorker'in navigator))return;let cancelled=false;
    const message=(event:MessageEvent)=>{if(event.data?.type==='OFFLINE_READY'&&!cancelled)setOfflineReady(true);};navigator.serviceWorker.addEventListener('message',message);
    const cache=async()=>{try{await navigator.serviceWorker.register('/sw.js');const registration=await navigator.serviceWorker.ready;await Promise.all(['Inter Variable','Manrope Variable','DM Sans','Space Grotesk','Lora'].flatMap(f=>[400,600].map(w=>document.fonts.load(`${w} 14px "${f}"`))));await document.fonts.ready;const assets=performance.getEntriesByType('resource').map(e=>e.name).filter(url=>url.startsWith(location.origin)&&(url.includes('/_next/static/')||url.includes('/images/')));registration.active?.postMessage({type:'CACHE_ASSETS',assets:[...new Set(assets)]});}catch{}};void cache();return()=>{cancelled=true;navigator.serviceWorker.removeEventListener('message',message);};
  },[]);
  useEffect(()=>{const listener=()=>setFullScreen(!!document.fullscreenElement);document.addEventListener('fullscreenchange',listener);return()=>document.removeEventListener('fullscreenchange',listener);},[]);
  const fullscreen=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notify('Le plein écran n’est pas disponible dans ce navigateur.');}};
  const install=async()=>{if(installEvent.current){await installEvent.current.prompt();const choice=await installEvent.current.userChoice;if(choice.outcome==='accepted')notify('Frame est installé sur cet appareil.');installEvent.current=null;}else notify('Dans le menu du navigateur, choisissez « Installer » ou « Ajouter à l’écran d’accueil ».');};
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement).closest('input,textarea,select,[contenteditable="true"]'))return;if(dialog)return;
      const command=e.metaKey||e.ctrlKey;if(command&&e.key.toLowerCase()==='z'){e.preventDefault();if(e.shiftKey)redo();else undo();return;}if(command&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return;}if(command&&e.key.toLowerCase()==='s'){e.preventDefault();void save().then(()=>notify('Projet sauvegardé sur cet appareil.')).catch(e=>notify(e.message));return;}if(command&&e.key.toLowerCase()==='d'){e.preventDefault();duplicate();return;}if(command&&e.key.toLowerCase()==='g'){e.preventDefault();group();return;}if(command&&e.key.toLowerCase()==='a'){e.preventDefault();const allUnlocked=project.layers.filter(l=>!l.locked).map(l=>l.id);if(allUnlocked.length){setSelection(allUnlocked);setSelectedId(allUnlocked[0]);notify(`${allUnlocked.length} calques sélectionnés.`);}return;}
      if(e.code==='Space'){e.preventDefault();togglePlayback();return;}if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove();return;}
      if(e.key==='Escape'){setMobilePanel(null);select('');return;}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)&&selected&&!selected.locked){e.preventDefault();const f=selected.frames[target],step=e.shiftKey?10:1;setFrame(selectedId,{x:f.x+(e.key==='ArrowRight'?step:e.key==='ArrowLeft'?-step:0),y:f.y+(e.key==='ArrowDown'?step:e.key==='ArrowUp'?-step:0)},true);return;}
      if(command||e.altKey)return;switch(e.key.toLowerCase()){case'v':setTool('select');break;case'h':setTool('hand');break;case'r':addLayer('rectangle');break;case'o':addLayer('circle');break;case't':addLayer('text');break;case'i':setDialog('image');break;case'e':setDialog('elements');break;case'?':setDialog('help');break;}
    };window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
  },[dialog,redo,undo,save,notify,duplicate,group,togglePlayback,remove,select,selected,target,selectedId,setFrame,addLayer,project.layers]);
  useEffect(()=>{if(dialog==='preview'&&project.settings.trigger==='auto'){const timeout=setTimeout(()=>startPlayback(true),400);return()=>clearTimeout(timeout);}},[dialog,project.settings.trigger,startPlayback]);
  useEffect(()=>{if(dialog!=='preview'||project.settings.trigger!=='shake')return;let last=0;const motionEvent=(e:DeviceMotionEvent)=>{const a=e.accelerationIncludingGravity;if(a&&Math.hypot(a.x??0,a.y??0,a.z??0)>24&&Date.now()-last>1200){last=Date.now();startPlayback(true);}};window.addEventListener('devicemotion',motionEvent);return()=>window.removeEventListener('devicemotion',motionEvent);},[dialog,project.settings.trigger,startPlayback]);
  const enableSensor=async()=>{try{const Sensor=DeviceMotionEvent as typeof DeviceMotionEvent&{requestPermission?:()=>Promise<string>};if(Sensor.requestPermission){const status=await Sensor.requestPermission();notify(status==='granted'?'Capteur activé. Secouez doucement le téléphone.':'Accès au capteur refusé. Utilisez le bouton Lecture.');}else notify('Secouez doucement le téléphone. Si aucun capteur n’est disponible, utilisez Lecture.');}catch{notify('Capteur indisponible. Utilisez le bouton Lecture.');}};
  const canvasProps={project,selectedId,target,progress,playing,reduced:systemReduced||reduceMotion,onSelect:select,onFrame:setFrame,onCheckpoint:checkpoint,onState:changeState,onAddState:addState,onAdd:addLayer,onImage:()=>setDialog('image'),onElements:()=>setDialog('elements'),onDropImage:handleDropImage,onSettings:settings,tool,onTool:setTool,zoom,onZoom:setZoom};
  return <main className={`frame-app theme-${theme} ${contrast?'high-contrast':''} ${collapsed?'timeline-is-collapsed':''} ${mobilePanel?`mobile-panel-${mobilePanel}`:''}`}>
    <header className="app-header"><button className="brand" onClick={()=>setDialog('projects')} aria-label="Frame, ouvrir mes projets"><FrameLogo/><span>frame<span className="brand-period">.</span></span></button><span className="header-divider"/><div className="project-breadcrumb"><button className="projects-link" onClick={()=>setDialog('projects')}>Mes projets</button><ChevronRight className="breadcrumb-chevron" size={13}/>{renaming?<input className="project-name-input" autoFocus aria-label="Nom du projet" value={project.name} onChange={e=>apply(p=>{p.name=e.target.value.slice(0,160);})} onBlur={()=>setRenaming(false)} onKeyDown={e=>{if(e.key==='Enter')setRenaming(false);}}/>:<button className="project-name" onClick={()=>setRenaming(true)} title="Renommer le projet">{project.name}<ChevronDown size={12}/></button>}<span className="saved-check" title={saveStatus==='saved'?'Enregistré sur cet appareil':saveStatus==='error'?'Erreur de sauvegarde':'Enregistrement…'}>{saveStatus==='saving'?<LoaderCircle size={13} className="spin"/>:saveStatus==='error'?<Info size={13}/>:<CheckCheck size={13}/>}</span></div><div className="history-buttons"><IconButton label="Annuler (Ctrl Z)" disabled={!canUndo} onClick={undo}><Undo2 size={17}/></IconButton><IconButton label="Rétablir (Ctrl Maj Z)" disabled={!canRedo} onClick={redo}><Redo2 size={17}/></IconButton></div><div className="header-spacer"/><span className="local-badge"><span/>100 % local</span><button className="preview-button" onClick={()=>{setPlaying(false);setProgress(0);if(target===project.states[0].id)setTarget(project.states[1].id);setDialog('preview');}}><Play size={14}/><span>Aperçu</span></button><button className="export-button" onClick={()=>setDialog('export')}><span>Exporter</span><ArrowUpRight size={16}/></button></header>
    <div className="editor-grid">
      <Sidebar project={project} selectedId={selectedId} selection={selection} target={target} onSelect={select} onPatch={patchLayer} onReorder={reorder} onState={changeState} onAddState={addState} onDuplicate={duplicate} onDelete={remove} onGroup={group} onComponent={createComponent} onInsertComponent={insertComponent} onAdd={()=>setDialog('elements')} onHelp={()=>setDialog('help')} onSettings={()=>setDialog('settings')} saveStatus={saveStatus}/>
      <section className="workspace"><div className="workspace-topbar"><div className="canvas-label"><span>Canevas</span><span className="canvas-tab-dot"/></div><label className="format-select">{project.format==='phone'?<Smartphone size={14}/>:project.format==='tablet'?<Tablet size={14}/>:<Square size={14}/>}<select aria-label="Format du canevas" value={project.format} onChange={e=>apply(p=>{p.format=e.target.value as CanvasFormat;})}>{Object.entries(FORMATS).map(([id,f])=><option value={id} key={id}>{f.name}</option>)}</select><ChevronDown size={11}/></label><span className="canvas-format-size">{FORMATS[project.format].width} × {FORMATS[project.format].height}</span><span className="header-spacer"/><IconButton label={fullScreen?'Quitter le plein écran':'Plein écran'} onClick={()=>void fullscreen()}>{fullScreen?<Minimize2 size={15}/>:<Maximize2 size={15}/>}</IconButton><span className="toolbar-divider"/><div className="zoom-control"><IconButton label="Dézoomer" onClick={()=>setZoom(v=>clamp(v-10,30,220))}><Minus size={13}/></IconButton><button onClick={()=>setZoom(100)} title="Ajuster le canevas">{zoom} %</button><IconButton label="Zoomer" onClick={()=>setZoom(v=>clamp(v+10,30,220))}><Plus size={13}/></IconButton></div></div><Canvas {...canvasProps}/></section>
      <Inspector project={project} layer={selected} target={target} tab={tab} onTab={setTab} onFrame={patch=>{if(selected?.locked){notify('Ce calque est verrouillé.');return;}setFrame(selectedId,patch,true);setProgress(1);}} onMotion={(patch,record=true)=>motion(selectedId,patch,record)} onSettings={settings} onContent={content=>patchLayer(selectedId,{content})} onRename={name=>patchLayer(selectedId,{name})} onCheckpoint={checkpoint} onImage={()=>setDialog('image')} onDuplicate={duplicate} onStagger={stagger}/>
      <Timeline project={project} selectedId={selectedId} progress={progress} playing={playing} speed={speed} collapsed={collapsed} onCollapse={()=>setCollapsed(!collapsed)} onSelect={select} onPlay={togglePlayback} onSeek={seek} onSpeed={setSpeed} onLoop={()=>settings({loop:project.settings.loop==='none'?'loop':'none'})} onStagger={stagger} onMotion={(id,patch)=>motion(id,patch,false)} onCheckpoint={checkpoint}/>
    </div>
    <nav className="mobile-panel-nav" aria-label="Panneaux d’édition"><button className={mobilePanel==='layers'?'active':''} onClick={()=>setMobilePanel(mobilePanel==='layers'?null:'layers')}><Layers size={17}/>Calques</button><button className={mobilePanel==='design'?'active':''} onClick={()=>{setTab('design');setMobilePanel(mobilePanel==='design'?null:'design');}}><SlidersHorizontal size={17}/>Design</button><button className={mobilePanel==='animation'?'active':''} onClick={()=>{setTab('animation');setMobilePanel(mobilePanel==='animation'?null:'animation');}}><Sparkles size={17}/>Animation</button><button onClick={()=>setDialog('projects')}><FrameLogo size={17}/>Projets</button></nav>
    {mobilePanel&&<button className="mobile-panel-close" aria-label="Fermer le panneau" onClick={()=>setMobilePanel(null)}><X size={17}/></button>}
    <footer className="app-statusbar"><button className={`save-status ${saveStatus==='error'?'save-error':''}`} onClick={()=>void save().then(()=>notify('Tout est sauvegardé localement.')).catch(e=>notify(e.message))}><span/>{saveStatus==='saving'?'Enregistrement…':saveStatus==='error'?'Échec de sauvegarde — exporter une copie':'Toutes les modifications sont enregistrées'}</button><span className="status-local"><HardDrive size={11}/>Stockage local</span><div className="header-spacer"/><span className="status-tip"><MousePointer2 size={11}/>Sélectionner<span>·</span><kbd>Espace</kbd>pour lire</span><button className="offline-status" onClick={()=>setDialog('settings')}><ShieldCheck size={12}/>{offlineReady?'Prêt pour le mode avion':'Conçu pour rester hors ligne'}</button><span className="version-label">v1.0</span></footer>
    <input ref={imageInput} type="file" className="hidden-input" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e=>void handleImage(e.target.files?.[0])}/><input ref={projectInput} type="file" className="hidden-input" accept=".json,application/json" onChange={e=>void importProject(e.target.files?.[0])}/>
    {dialog==='projects'&&<ProjectsDialog current={project} onOpen={openProject} onClose={closeDialog} onImport={()=>projectInput.current?.click()} notify={notify}/>}
    {dialog==='export'&&<ExportDialog project={project} target={target} onClose={closeDialog} notify={notify}/>}
    {dialog==='settings'&&<SettingsDialog theme={theme} onTheme={t=>{setTheme(t);localStorage.setItem('frame-theme',t);}} contrast={contrast} onContrast={v=>{setContrast(v);localStorage.setItem('frame-contrast',String(v));}} reduced={reduceMotion} onReduced={v=>{setReduceMotion(v);localStorage.setItem('frame-reduce',String(v));}} systemReduced={systemReduced} offlineReady={offlineReady} onInstall={()=>void install()} onClose={closeDialog}/>}
    {dialog==='help'&&<HelpDialog onClose={closeDialog}/>}
    {(dialog==='add'||dialog==='elements')&&<ElementsDialog onAddLayer={addLayer} onAddIcon={addIcon} onAddShapePreset={addShapePreset} onAddUIPreset={addUIPreset} onOpenImageImport={()=>setDialog('image')} onClose={closeDialog}/>}
    {dialog==='image'&&<ImageImportDialog onImport={importImageContent} canReplace={selected?.kind==='image'} selectedLayerName={selected?.name} onClose={closeDialog} notify={notify}/>}
    {dialog==='preview'&&<Modal title="Place au mouvement." subtitle="Un prototype. Toute la sensation." onClose={()=>{setDialog(null);setPlaying(false);setProgress(1);}} wide><div className="preview-content"><Canvas {...canvasProps} preview zoom={100} onZoom={()=>{}} onTrigger={()=>startPlayback(true)}/><div className="preview-controls"><button className="primary-button" onClick={togglePlayback}>{playing?<Pause size={15}/>:<Play size={15}/>} {playing?'Pause':'Lire l’animation'}</button><span>{({tap:'Touchez le prototype pour jouer.',longpress:'Maintenez le doigt pendant 0,5 seconde.',swipe:'Glissez sur le prototype.',auto:'La lecture démarre automatiquement.',shake:'Secouez doucement votre téléphone.'})[project.settings.trigger]}</span>{project.settings.trigger==='shake'&&<button className="secondary-button" onClick={()=>void enableSensor()}>Activer le capteur</button>}<input type="range" className="accent-range" aria-label="Progression de l’aperçu" min="0" max="1" step=".001" value={progress} onChange={e=>seek(Number(e.target.value))}/></div></div></Modal>}
    {toast&&<div className="toast" role="status"><span className="toast-icon"><Check size={14}/></span><span>{toast}</span><IconButton label="Fermer la notification" onClick={()=>setToast('')}><X size={13}/></IconButton></div>}
  </main>;
}
