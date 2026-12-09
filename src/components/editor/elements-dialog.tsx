'use client';
import { useState, useMemo } from 'react';
import { Search, Sparkles, Square, Circle, Triangle, Minus, Type, ImagePlus, Check, SlidersHorizontal, Layers, Plus } from 'lucide-react';
import { ICON_LIBRARY, ICON_CATEGORIES, SHAPE_PRESETS, UI_PRESETS, type IconDefinition } from '@/domain/elements';
import { VectorIcon } from './vector-icon';
import { Modal } from './ui';

interface ElementsDialogProps {
  onClose: () => void;
  onAddIcon: (iconId: string, iconName: string) => void;
  onAddShape: (preset: typeof SHAPE_PRESETS[0]) => void;
  onAddUIPreset: (preset: typeof UI_PRESETS[0]) => void;
  onAddStandard: (kind: 'rectangle' | 'circle' | 'polygon' | 'line' | 'text') => void;
  onOpenImageModal: () => void;
}

export function ElementsDialog({
  onClose,
  onAddIcon,
  onAddShape,
  onAddUIPreset,
  onAddStandard,
  onOpenImageModal,
}: ElementsDialogProps) {
  const [tab, setTab] = useState<'icons' | 'shapes' | 'ui'>('icons');
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filteredIcons = useMemo(() => {
    const q = search.toLowerCase().trim();
    return ICON_LIBRARY.filter(icon => {
      const matchesCat = category === 'all' || icon.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        icon.name.toLowerCase().includes(q) ||
        icon.id.toLowerCase().includes(q) ||
        icon.tags.some(t => t.toLowerCase().includes(q))
      );
    });
  }, [category, search]);

  return (
    <Modal
      title="Bibliothèque d’éléments & d’icônes"
      subtitle="Explorez plus de 100 vecteurs, formes et composants prêts à être animés."
      onClose={onClose}
      wide
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '0 24px 24px' }}>
        {/* Top Mode Tabs */}
        <div className="dialog-segments" style={{ width: '100%', marginTop: 12 }}>
          <button
            className={tab === 'icons' ? 'active' : ''}
            onClick={() => setTab('icons')}
          >
            <Sparkles size={14} />
            Icônes vectorielles ({ICON_LIBRARY.length})
          </button>
          <button
            className={tab === 'shapes' ? 'active' : ''}
            onClick={() => setTab('shapes')}
          >
            <Square size={14} />
            Formes de base & Préréglages ({SHAPE_PRESETS.length + 5})
          </button>
          <button
            className={tab === 'ui' ? 'active' : ''}
            onClick={() => setTab('ui')}
          >
            <Layers size={14} />
            Composants d’interface ({UI_PRESETS.length})
          </button>
        </div>

        {tab === 'icons' && (
          <>
            {/* Search and Category Filter */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <div
                className="project-search"
                style={{
                  flex: 1,
                  minWidth: 220,
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  borderRadius: 6,
                  padding: '6px 12px',
                }}
              >
                <Search size={14} style={{ color: 'var(--muted)' }} />
                <input
                  type="text"
                  placeholder="Rechercher une icône (ex: cœur, play, flèche, wifi, étoile)…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ width: '100%', background: 'transparent', border: 0, fontSize: 11, outline: 'none' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4, maxWidth: '100%' }}>
                {ICON_CATEGORIES.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setCategory(cat.id)}
                    style={{
                      fontSize: 10,
                      padding: '4px 10px',
                      borderRadius: 14,
                      whiteSpace: 'nowrap',
                      border: '1px solid var(--line)',
                      background: category === cat.id ? 'var(--accent)' : 'var(--surface)',
                      color: category === cat.id ? '#242b18' : 'var(--subtle)',
                      fontWeight: category === cat.id ? 600 : 400,
                      transition: 'all 0.15s ease',
                      cursor: 'pointer',
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Icon Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(88px, 1fr))',
                gap: 8,
                maxHeight: '420px',
                overflowY: 'auto',
                padding: '4px 2px',
              }}
            >
              {filteredIcons.map(icon => (
                <button
                  key={icon.id}
                  onClick={() => {
                    onAddIcon(icon.id, icon.name);
                    onClose();
                  }}
                  title={`Ajouter l'icône ${icon.name}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    padding: '12px 6px',
                    borderRadius: 8,
                    border: '1px solid var(--line-soft)',
                    background: 'var(--bg)',
                    color: 'var(--text)',
                    transition: 'all 0.15s ease',
                    cursor: 'pointer',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--accent)';
                    e.currentTarget.style.background = 'var(--surface-hover)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--line-soft)';
                    e.currentTarget.style.background = 'var(--bg)';
                    e.currentTarget.style.transform = 'none';
                  }}
                >
                  <VectorIcon name={icon.id} size={24} color="var(--accent)" strokeWidth={1.8} />
                  <span
                    style={{
                      fontSize: 9,
                      textAlign: 'center',
                      color: 'var(--subtle)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      width: '100%',
                      padding: '0 2px',
                    }}
                  >
                    {icon.name}
                  </span>
                </button>
              ))}

              {filteredIcons.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 10px', color: 'var(--subtle)' }}>
                  <Search size={24} style={{ margin: '0 auto 8px', opacity: 0.5 }} />
                  <p style={{ margin: 0, fontSize: 11 }}>Aucune icône ne correspond à « {search} ».</p>
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'shapes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Standard Shape Tools */}
            <div>
              <span style={{ fontSize: 10, letterSpacing: 1, color: 'var(--muted)', fontWeight: 600 }}>FORMES BASIQUES</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10, marginTop: 8 }}>
                {[
                  { kind: 'rectangle', name: 'Rectangle', icon: Square, desc: 'Coins arrondis, dégradés' },
                  { kind: 'circle', name: 'Cercle / Ovale', icon: Circle, desc: 'Bulles, avatars, disques' },
                  { kind: 'polygon', name: 'Polygone régulier', icon: Triangle, desc: 'Étoiles, badges géométriques' },
                  { kind: 'line', name: 'Ligne / Filet', icon: Minus, desc: 'Séparateurs, trajectoires' },
                  { kind: 'text', name: 'Bloc de texte', icon: Type, desc: 'Titres, paragraphes, labels' },
                ].map(item => (
                  <button
                    key={item.kind}
                    onClick={() => {
                      onAddStandard(item.kind as any);
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 6,
                      padding: 12,
                      borderRadius: 8,
                      border: '1px solid var(--line)',
                      background: 'var(--bg)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--accent)';
                      e.currentTarget.style.background = 'var(--surface-hover)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--line)';
                      e.currentTarget.style.background = 'var(--bg)';
                    }}
                  >
                    <item.icon size={22} style={{ color: 'var(--accent)' }} />
                    <strong style={{ fontSize: 11, fontWeight: 500, color: 'var(--text)' }}>{item.name}</strong>
                    <span style={{ fontSize: 8, color: 'var(--muted)' }}>{item.desc}</span>
                  </button>
                ))}

                <button
                  onClick={() => {
                    onClose();
                    onOpenImageModal();
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 6,
                    padding: 12,
                    borderRadius: 8,
                    border: '1px dashed var(--accent)',
                    background: 'var(--surface)',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                >
                  <ImagePlus size={22} style={{ color: 'var(--accent)' }} />
                  <strong style={{ fontSize: 11, fontWeight: 500, color: 'var(--accent)' }}>Importer une image</strong>
                  <span style={{ fontSize: 8, color: 'var(--muted)' }}>PNG, JPG, WebP, SVG</span>
                </button>
              </div>
            </div>

            {/* Shape Presets */}
            <div>
              <span style={{ fontSize: 10, letterSpacing: 1, color: 'var(--muted)', fontWeight: 600 }}>PRÉRÉGLAGES DE FORMES STYLISÉES</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 10, marginTop: 8 }}>
                {SHAPE_PRESETS.map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      onAddShape(preset);
                      onClose();
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      gap: 8,
                      padding: 12,
                      borderRadius: 8,
                      border: '1px solid var(--line)',
                      background: 'var(--bg)',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--accent)';
                      e.currentTarget.style.background = 'var(--surface-hover)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--line)';
                      e.currentTarget.style.background = 'var(--bg)';
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: 38,
                        borderRadius: 6,
                        background: preset.gradient
                          ? `linear-gradient(135deg, ${preset.fill}, ${preset.fillEnd})`
                          : preset.fill,
                        border: preset.stroke ? `${preset.strokeWidth}px solid ${preset.stroke}` : 'none',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    />
                    <strong style={{ fontSize: 11, fontWeight: 500, color: 'var(--text)' }}>{preset.name}</strong>
                    <span style={{ fontSize: 8, color: 'var(--subtle)' }}>
                      {preset.width} × {preset.height} px
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'ui' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {UI_PRESETS.map(preset => (
              <div
                key={preset.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  padding: 14,
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                  background: 'var(--bg)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 11, fontWeight: 500 }}>{preset.name}</strong>
                  <span style={{ fontSize: 8, color: 'var(--accent)', background: 'rgba(221,238,172,0.1)', padding: '2px 6px', borderRadius: 4 }}>
                    {preset.category}
                  </span>
                </div>
                <div
                  style={{
                    height: 80,
                    borderRadius: 6,
                    background: '#191a1b',
                    border: '1px solid var(--line-soft)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 8,
                  }}
                >
                  {preset.id === 'primary-button' && (
                    <div style={{ background: '#ddeeac', color: '#242b18', padding: '8px 18px', borderRadius: 20, fontSize: 10, fontWeight: 600 }}>
                      Démarrer
                    </div>
                  )}
                  {preset.id === 'status-chip' && (
                    <div style={{ background: '#32362a', border: '1px solid #ddeeac', color: '#ddeeac', padding: '4px 10px', borderRadius: 12, fontSize: 9, fontWeight: 600 }}>
                      ● EN LIGNE
                    </div>
                  )}
                  {preset.id === 'user-avatar-badge' && (
                    <div style={{ width: 44, height: 44, borderRadius: '50%', background: '#bba3ed', color: '#211e29', display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 16 }}>
                      F
                    </div>
                  )}
                  {preset.id === 'metric-card' && (
                    <div style={{ background: '#242629', border: '1px solid #3a3e42', borderRadius: 8, padding: '8px 12px', textAlign: 'center' }}>
                      <div style={{ fontSize: 7, color: '#929496', fontWeight: 600 }}>CADENCE</div>
                      <div style={{ fontSize: 14, color: '#ddeeac', fontWeight: 700 }}>120 FPS</div>
                    </div>
                  )}
                </div>
                <button
                  className="secondary-button"
                  style={{ fontSize: 10, padding: '0 8px', minHeight: 28, width: '100%' }}
                  onClick={() => {
                    onAddUIPreset(preset);
                    onClose();
                  }}
                >
                  <Plus size={12} />
                  Insérer dans la composition
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
