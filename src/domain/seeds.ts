import { DEFAULT_FRAME, DEFAULT_MOTION, type Frame, type Layer, type LayerKind, type Project } from './project';

const states = [{ id: 'a', name: 'État initial' }, { id: 'b', name: 'En lecture' }];
function layer(id: string, name: string, kind: LayerKind, b: Partial<Frame>, a: Partial<Frame> = {}, content = '', delay = 0): Layer {
  const frame = { ...DEFAULT_FRAME, ...b };
  return { id, name, kind, content, hidden: false, locked: kind === 'status', frames: { a: { ...frame, ...a }, b: frame }, motion: { ...DEFAULT_MOTION, delay, duration: 600 - delay } };
}
const settings: Project['settings'] = { loop: 'none', trigger: 'tap', onionSkin: false, onionOpacity: .2, snapping: true, background: '#f4f2ed' };
export function seedProjects(): Project[] {
  const now = new Date().toISOString();
  const music: Project = {
    version: 1, id: 'aura-music', name: 'Aura — Music player', updatedAt: now, format: 'phone', states: structuredClone(states), settings: { ...settings },
    layers: [
      layer('artwork', 'Pochette d’album', 'image', { x: 34, y: 143, width: 322, height: 322, radius: 20, corners: [20,20,20,20], shadow: 0 }, { x: 119, y: 202, width: 152, height: 152, rotation: -12, radius: 76, corners: [76,76,76,76] }, '/images/aura-artwork.jpg'),
      layer('title', 'Titre & artiste', 'text', { x: 36, y: 497, width: 310, height: 77, fontSize: 30, fontWeight: 600, fill: '#29272b', fontFamily: 'Manrope' }, { y: 399, opacity: .7 }, 'Weightless\nMarconi Union · Ambient', 80),
      layer('controls', 'Contrôles de lecture', 'controls', { x: 34, y: 655, width: 322, height: 70 }, { y: 613, scaleX: .8, scaleY: .8 }, '', 100),
      layer('progress', 'Barre de progression', 'progress', { x: 36, y: 594, width: 318, height: 39 }, { y: 540, opacity: .35, scaleX: .6 }, '', 40),
      layer('navigation', 'Navigation', 'navigation', { x: 30, y: 77, width: 330, height: 30 }, {}, '', 0),
      layer('system', 'Barre système', 'status', { x: 31, y: 21, width: 328, height: 23 }, {}, '', 0),
      layer('background', 'Arrière-plan', 'rectangle', { x: 0, y: 0, width: 390, height: 844, fill: '#f4f2ed', radius: 0, corners: [0,0,0,0] }, {}, '', 0),
    ],
  };
  music.layers[6].locked = true;
  const card: Project = {
    version: 1, id: 'studio-card', name: 'Studio — Carte vivante', updatedAt: now, format: 'square', states: structuredClone(states), settings: { ...settings, background: '#e9e4ee' },
    layers: [
      layer('card-title', 'Titre du studio', 'text', { x: 70, y: 424, width: 460, height: 70, fontSize: 45, fontWeight: 600, fill: '#29202f', fontFamily: 'Space Grotesk' }, { y: 490, opacity: 0 }, 'Make room for wonder.', 100),
      layer('card-description', 'Signature', 'text', { x: 73, y: 504, width: 450, height: 40, fontSize: 16, fill: '#766780', letterSpacing: 3 }, { opacity: 0, y: 530 }, 'STUDIO AURA — EXPLORATION 001', 150),
      layer('card-art', 'Matière en mouvement', 'image', { x: 60, y: 55, width: 480, height: 340, radius: 28, corners: [28,28,28,28] }, { x: 200, y: 180, width: 200, height: 200, rotation: 30 }, '/images/aura-artwork.jpg'),
      layer('card-bg', 'Arrière-plan', 'rectangle', { x: 0, y: 0, width: 600, height: 600, fill: '#f4f0f5', radius: 0, corners: [0,0,0,0] }),
    ],
  };
  const shapes: Project = {
    version: 1, id: 'bloom-shapes', name: 'Bloom — Jeu de formes', updatedAt: now, format: 'phone', states: structuredClone(states), settings: { ...settings, background: '#22262a', loop: 'pingpong' },
    layers: [
      layer('bloom-title', 'Titre', 'text', { x: 35, y: 75, width: 320, height: 150, fontSize: 58, fontWeight: 500, fill: '#e8f6ac', fontFamily: 'Space Grotesk' }, { y: 105, opacity: .3 }, 'Let ideas\nbloom.', 80),
      layer('bloom-disc', 'Orbite citron', 'circle', { x: 68, y: 280, width: 250, height: 250, fill: '#e5f5a1', rotation: 0 }, { x: 120, y: 350, width: 140, height: 140, fill: '#b49de3' }),
      layer('bloom-small', 'Satellite lilas', 'circle', { x: 240, y: 490, width: 100, height: 100, fill: '#b49de3' }, { x: 25, y: 300, width: 70, height: 70 }, '', 100),
      layer('bloom-square', 'Carré corail', 'rectangle', { x: 48, y: 550, width: 130, height: 130, fill: '#ef977e', rotation: 30, radius: 24, corners: [24,24,24,24] }, { x: 210, y: 620, rotation: -30, scaleX: .5, scaleY: .5 }, '', 160),
      layer('bloom-footer', 'Signature', 'text', { x: 35, y: 756, width: 320, height: 30, fill: '#a1a5a6', fontSize: 12, letterSpacing: 3 }, {}, 'A LITTLE MOTION. A LOT OF POSSIBILITY.'),
    ],
  };
  shapes.layers[1].motion.easing = 'spring';
  return [music, card, shapes];
}
export function blankProject(id: string, name: string): Project {
  return { version: 1, id, name, updatedAt: new Date().toISOString(), format: 'phone', states: structuredClone(states), layers: [], settings: { ...settings } };
}
