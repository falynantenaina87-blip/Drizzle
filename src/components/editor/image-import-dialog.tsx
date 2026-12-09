'use client';
import { useState, useRef, type DragEvent } from 'react';
import { ImagePlus, Upload, Sparkles, Check, Clipboard, FileImage, RefreshCw, X, ArrowUpRight, Plus } from 'lucide-react';
import { CURATED_IMAGE_PRESETS } from '@/domain/elements';
import { compressImage } from '@/data/local/export';
import { Modal } from './ui';

interface ImageImportDialogProps {
  onClose: () => void;
  onImport: (content: string, isReplace?: boolean) => void;
  hasSelectedImageLayer: boolean;
  selectedLayerName?: string;
}

export function ImageImportDialog({
  onClose,
  onImport,
  hasSelectedImageLayer,
  selectedLayerName,
}: ImageImportDialogProps) {
  const [tab, setTab] = useState<'upload' | 'gallery' | 'paste'>('upload');
  const [replace, setReplace] = useState(hasSelectedImageLayer);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileInfo, setFileInfo] = useState<{ name: string; size: string; width?: number; height?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pasteText, setPasteText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setLoading(true);
    setError('');
    try {
      const dataUrl = await compressImage(file);
      const img = new Image();
      img.onload = () => {
        setPreview(dataUrl);
        setFileInfo({
          name: file.name,
          size: `${Math.round(file.size / 1024)} ko`,
          width: img.width,
          height: img.height,
        });
        setLoading(false);
      };
      img.onerror = () => {
        setPreview(dataUrl);
        setFileInfo({
          name: file.name,
          size: `${Math.round(file.size / 1024)} ko`,
        });
        setLoading(false);
      };
      img.src = dataUrl;
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const handlePasteFromClipboard = async () => {
    setLoading(true);
    setError('');
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const item of items) {
          const type = item.types.find(t => t.startsWith('image/'));
          if (type) {
            const blob = await item.getType(type);
            const file = new File([blob], 'clipboard-image.png', { type });
            await processFile(file);
            return;
          }
        }
      }
      // Fallback to text clipboard
      const text = await navigator.clipboard.readText();
      if (text && (text.startsWith('data:image/') || text.startsWith('<svg'))) {
        setPasteText(text);
        setPreview(text.startsWith('<svg') ? `data:image/svg+xml;utf8,${encodeURIComponent(text)}` : text);
      } else {
        setError('Aucune image trouvée dans le presse-papiers.');
      }
    } catch {
      setError('Presse-papiers inaccessible. Utilisez le champ texte ci-dessous ou le sélecteur de fichier.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmImport = (contentToImport: string) => {
    onImport(contentToImport, replace);
    onClose();
  };

  return (
    <Modal
      title="Atelier d’importation d’images"
      subtitle="Importez, compressez et intégrez des visuels locaux dans tous vos états."
      onClose={onClose}
      wide
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '0 24px 24px' }}>
        {/* Destination mode toggle if image is currently selected */}
        {hasSelectedImageLayer && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: 6,
              padding: '8px 14px',
              fontSize: 10,
            }}
          >
            <span>
              Calque actuel : <strong style={{ color: 'var(--accent)' }}>{selectedLayerName}</strong>
            </span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className={`secondary-button ${replace ? 'active' : ''}`}
                style={{
                  fontSize: 9,
                  minHeight: 26,
                  padding: '0 10px',
                  borderColor: replace ? 'var(--accent)' : 'var(--line)',
                  color: replace ? 'var(--accent)' : 'var(--subtle)',
                }}
                onClick={() => setReplace(true)}
              >
                Remplacer l’image du calque
              </button>
              <button
                className={`secondary-button ${!replace ? 'active' : ''}`}
                style={{
                  fontSize: 9,
                  minHeight: 26,
                  padding: '0 10px',
                  borderColor: !replace ? 'var(--accent)' : 'var(--line)',
                  color: !replace ? 'var(--accent)' : 'var(--subtle)',
                }}
                onClick={() => setReplace(false)}
              >
                Créer un nouveau calque
              </button>
            </div>
          </div>
        )}

        {/* Tab selection */}
        <div className="dialog-segments" style={{ width: '100%' }}>
          <button
            className={tab === 'upload' ? 'active' : ''}
            onClick={() => setTab('upload')}
          >
            <Upload size={14} />
            Fichier local (PNG, JPG, WebP, SVG)
          </button>
          <button
            className={tab === 'gallery' ? 'active' : ''}
            onClick={() => setTab('gallery')}
          >
            <Sparkles size={14} />
            Galerie d’œuvres & fonds prêts à l’emploi
          </button>
          <button
            className={tab === 'paste' ? 'active' : ''}
            onClick={() => setTab('paste')}
          >
            <Clipboard size={14} />
            Coller depuis presse-papiers ou code SVG
          </button>
        </div>

        {error && (
          <div role="alert" className="error-message" style={{ margin: '0' }}>
            {error}
          </div>
        )}

        {tab === 'upload' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {!preview ? (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInput.current?.click()}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  padding: '40px 20px',
                  borderRadius: 10,
                  border: isDragging ? '2px dashed var(--accent)' : '1px dashed var(--line)',
                  background: isDragging ? 'rgba(221,238,172,0.06)' : 'var(--bg)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'var(--surface)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--accent)',
                  }}
                >
                  <Upload size={24} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <strong style={{ fontSize: 13, display: 'block', color: 'var(--text)' }}>
                    Glissez-déposez une image ici
                  </strong>
                  <span style={{ fontSize: 10, color: 'var(--subtle)', marginTop: 4, display: 'block' }}>
                    ou cliquez pour parcourir vos fichiers
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 12, fontSize: 8, color: 'var(--muted)', marginTop: 4 }}>
                  <span>PNG, JPEG, WebP jusqu’à 12 Mo</span>
                  <span>·</span>
                  <span>SVG vectoriel sécurisé</span>
                  <span>·</span>
                  <span>Compression locale automatique</span>
                </div>
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  gap: 18,
                  alignItems: 'center',
                  background: 'var(--bg)',
                  padding: 16,
                  borderRadius: 8,
                  border: '1px solid var(--line)',
                }}
              >
                <div
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 6,
                    overflow: 'hidden',
                    background: '#121413',
                    display: 'grid',
                    placeItems: 'center',
                    border: '1px solid var(--line-soft)',
                  }}
                >
                  <img src={preview} alt="Aperçu" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                  <strong style={{ fontSize: 13 }}>{fileInfo?.name}</strong>
                  <span style={{ fontSize: 10, color: 'var(--subtle)' }}>
                    Poids optimisé : {fileInfo?.size} {fileInfo?.width ? `· ${fileInfo.width} × ${fileInfo.height} px` : ''}
                  </span>
                  <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                    <button
                      className="primary-button"
                      style={{ fontSize: 11 }}
                      onClick={() => handleConfirmImport(preview)}
                    >
                      <Check size={14} />
                      {replace ? 'Remplacer l’image du calque' : 'Insérer cette image'}
                    </button>
                    <button
                      className="secondary-button"
                      style={{ fontSize: 11 }}
                      onClick={() => {
                        setPreview(null);
                        setFileInfo(null);
                      }}
                    >
                      <RefreshCw size={12} />
                      Choisir une autre
                    </button>
                  </div>
                </div>
              </div>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              style={{ display: 'none' }}
              onChange={e => {
                const f = e.target.files?.[0];
                if (f) processFile(f);
              }}
            />
          </div>
        )}

        {tab === 'gallery' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
              gap: 12,
              maxHeight: '440px',
              overflowY: 'auto',
              padding: '4px 2px',
            }}
          >
            {CURATED_IMAGE_PRESETS.map(preset => (
              <div
                key={preset.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 8,
                  overflow: 'hidden',
                  border: '1px solid var(--line)',
                  background: 'var(--bg)',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    aspectRatio: '16/10',
                    background: '#191a1b',
                    overflow: 'hidden',
                    position: 'relative',
                  }}
                >
                  <img
                    src={preset.url}
                    alt={preset.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      fontSize: 8,
                      background: 'rgba(20,22,23,0.85)',
                      color: 'var(--accent)',
                      padding: '2px 6px',
                      borderRadius: 4,
                      backdropFilter: 'blur(4px)',
                    }}
                  >
                    {preset.category}
                  </span>
                </div>
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <strong style={{ fontSize: 11 }}>{preset.name}</strong>
                  <span style={{ fontSize: 8.5, color: 'var(--subtle)', lineHeight: 1.4 }}>
                    {preset.description}
                  </span>
                  <button
                    className="primary-button"
                    style={{ marginTop: 6, fontSize: 10, minHeight: 28 }}
                    onClick={() => handleConfirmImport(preset.url)}
                  >
                    <Plus size={12} />
                    {replace ? 'Appliquer au calque' : 'Insérer dans le canevas'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'paste' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="secondary-button"
                style={{ fontSize: 11 }}
                onClick={handlePasteFromClipboard}
                disabled={loading}
              >
                <Clipboard size={14} />
                Coller depuis le presse-papiers
              </button>
            </div>

            <textarea
              placeholder="Collez ici du code SVG (<svg...>) ou une URL base64 (data:image/png;base64,...)"
              value={pasteText}
              onChange={e => {
                const val = e.target.value.trim();
                setPasteText(val);
                if (val.startsWith('<svg')) {
                  setPreview(`data:image/svg+xml;utf8,${encodeURIComponent(val)}`);
                } else if (val.startsWith('data:image/')) {
                  setPreview(val);
                } else {
                  setPreview(null);
                }
              }}
              style={{
                width: '100%',
                minHeight: 120,
                background: 'var(--surface)',
                border: '1px solid var(--line)',
                borderRadius: 6,
                padding: 10,
                fontSize: 10,
                color: 'var(--text)',
                fontFamily: 'monospace',
              }}
            />

            {preview && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: 12,
                  borderRadius: 6,
                  border: '1px solid var(--line)',
                  background: 'var(--bg)',
                }}
              >
                <div style={{ width: 64, height: 64, borderRadius: 4, overflow: 'hidden', background: '#171918' }}>
                  <img src={preview} alt="Aperçu collé" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <strong style={{ fontSize: 11, display: 'block' }}>Contenu visuel valide</strong>
                  <span style={{ fontSize: 9, color: 'var(--subtle)' }}>Prêt à être intégré localement</span>
                </div>
                <button
                  className="primary-button"
                  style={{ fontSize: 11 }}
                  onClick={() => handleConfirmImport(preview)}
                >
                  <Check size={14} />
                  Insérer
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
