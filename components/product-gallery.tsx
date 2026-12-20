'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';

export function ProductGallery({ images }: { images: { url: string; alt: string }[] }) {
  const [selected, setSelected] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const current = images[selected];
  const move = useCallback((offset: number) => setSelected((index) => (index + offset + images.length) % images.length), [images.length]);

  useEffect(() => {
    if (!isExpanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setIsExpanded(false);
      if (event.key === 'ArrowLeft' && images.length > 1) move(-1);
      if (event.key === 'ArrowRight' && images.length > 1) move(1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isExpanded, images.length, move]);

  const openWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    setIsExpanded(true);
  };

  if (!images.length) return <div className="product-gallery-empty"><span aria-hidden="true">⌂</span><p>Imagen del producto por agregar</p></div>;

  return <div className="product-gallery">
    <div className="product-main-image" role="group" tabIndex={0} aria-label={`${current.alt}. Haz clic para ampliar`} aria-haspopup="dialog" onClick={() => setIsExpanded(true)} onKeyDown={openWithKeyboard} style={{ backgroundImage: `url("${current.url}")` }}>
      {images.length > 1 && <><button className="gallery-arrow gallery-prev" onClick={(event) => { event.stopPropagation(); move(-1); }} aria-label="Imagen anterior">‹</button><button className="gallery-arrow gallery-next" onClick={(event) => { event.stopPropagation(); move(1); }} aria-label="Imagen siguiente">›</button><span className="gallery-count">{selected + 1} / {images.length}</span></>}
      <button className="gallery-expand-button" type="button" aria-label="Ampliar imagen a pantalla completa" onClick={(event) => { event.stopPropagation(); setIsExpanded(true); }} style={{ position: 'absolute', top: 12, right: 12, zIndex: 2, display: 'flex', alignItems: 'center', gap: 6, minHeight: 28, border: '1px solid #ffffffb8', borderRadius: 999, padding: '0 9px', color: '#183052', background: '#fffffff0', boxShadow: '0 3px 12px #0b25431c', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}><svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: 13, height: 13, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }}><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/></svg><span>Ampliar</span></button>
    </div>
    {images.length > 1 && <div className="product-thumbnails" aria-label="Imágenes del producto">{images.map((image, index) => <button key={`${image.url}-${index}`} className={selected === index ? 'selected' : ''} onClick={() => setSelected(index)} aria-label={`Ver imagen ${index + 1}`} aria-pressed={selected === index} style={{ backgroundImage: `url("${image.url}")` }}/>)}</div>}
    {isExpanded && createPortal(<div className="product-image-lightbox" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsExpanded(false); }}>
      <div className="product-image-lightbox-dialog" role="dialog" aria-modal="true" aria-label="Imagen ampliada del producto" tabIndex={-1} ref={dialogRef}>
        <button className="product-image-lightbox-close" type="button" aria-label="Cerrar imagen ampliada" onClick={() => setIsExpanded(false)}>×</button>
        {images.length > 1 && <button className="product-image-lightbox-arrow is-prev" type="button" aria-label="Imagen anterior" onClick={() => move(-1)}>‹</button>}
        <div className="product-image-lightbox-image" role="img" aria-label={current.alt} style={{ backgroundImage: `url("${current.url}")` }}/>
        {images.length > 1 && <button className="product-image-lightbox-arrow is-next" type="button" aria-label="Imagen siguiente" onClick={() => move(1)}>›</button>}
        <span className="product-image-lightbox-count">{selected + 1} / {images.length}</span>
      </div>
    </div>, document.body)}
  </div>;
}
