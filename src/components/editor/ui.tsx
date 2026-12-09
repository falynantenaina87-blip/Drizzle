'use client';
import { useEffect, useRef, type ReactNode, type ButtonHTMLAttributes } from 'react';
import { X, ImageIcon, Type, SlidersHorizontal, Minus, Navigation, Smartphone, Square, Circle, Triangle, Sparkles } from 'lucide-react';
import type { LayerKind } from '@/domain/project';
export function IconButton({ label, children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: ReactNode }) {
  return <button type="button" className={`icon-button ${className}`} aria-label={label} title={label} {...props}>{children}</button>;
}
export function LayerIcon({ kind, size = 15 }: { kind: LayerKind; size?: number }) {
  const Icon = { image: ImageIcon, text: Type, controls: SlidersHorizontal, progress: Minus, navigation: Navigation, status: Smartphone, rectangle: Square, circle: Circle, polygon: Triangle, line: Minus, icon: Sparkles }[kind] ?? Sparkles;
  return <Icon size={size} strokeWidth={1.6} />;
}
export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (value: boolean)=>void; label: string }) {
  return <button className={`toggle ${checked?'is-on':''}`} role="switch" aria-checked={checked} aria-label={label} onClick={()=>onChange(!checked)}><span /></button>;
}
export function Field({ label, value, onChange, suffix, min, max, step = 1 }: { label: string; value: number; onChange: (value: number)=>void; suffix?: string; min?: number; max?: number; step?: number }) {
  return <label className="number-field"><span>{label}</span><div><input aria-label={label} type="number" min={min} max={max} step={step} value={Math.round(value*100)/100} onChange={e=>{const n = Number(e.target.value); if (Number.isFinite(n)) onChange(Math.min(max??Infinity,Math.max(min??-Infinity,n)));}} />{suffix&&<small>{suffix}</small>}</div></label>;
}
export function Modal({ title, subtitle, children, onClose, wide = false }: { title: string; subtitle?: string; children: ReactNode; onClose: ()=>void; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const previous = document.activeElement as HTMLElement;
    const root = ref.current;
    const first = root?.querySelector<HTMLElement>('button, input, select, textarea, [tabindex="0"]'); first?.focus();
    const key = (event: KeyboardEvent)=>{
      if (event.key === 'Escape') onClose();
      if (event.key === 'Tab' && root) {
        const elements = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex="0"]')).filter(el=>el.offsetParent!==null);
        const first = elements[0], last = elements[elements.length-1];
        if (event.shiftKey && document.activeElement===first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement===last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown',key); return ()=>{document.removeEventListener('keydown',key); previous?.focus();};
  },[onClose]);
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><div ref={ref} className={`modal ${wide?'modal-wide':''}`} role="dialog" aria-modal="true" aria-label={title}><div className="modal-heading"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><IconButton label="Fermer" onClick={onClose}><X size={19}/></IconButton></div>{children}</div></div>;
}
export function FrameLogo({ size = 25 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M4 4h9v6H10v3H4V4Zm11 0h9v9h-6v-3h-3V4ZM4 15h6v3h3v6H4v-9Zm14 0h6v9h-9v-6h3v-3Z" fill="currentColor"/></svg>;
}
