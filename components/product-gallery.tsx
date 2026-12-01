'use client';

import { useState } from 'react';

export function ProductGallery({ images }: { images: { url: string; alt: string }[] }) {
  const [selected, setSelected] = useState(0);
  const current = images[selected];
  const move = (offset: number) => setSelected((index) => (index + offset + images.length) % images.length);

  if (!images.length) return <div className="product-gallery-empty"><span aria-hidden="true">⌂</span><p>Imagen del producto por agregar</p></div>;

  return <div className="product-gallery">
    <div className="product-main-image" role="img" aria-label={current.alt} style={{ backgroundImage: `url("${current.url}")` }}>
      {images.length > 1 && <><button className="gallery-arrow gallery-prev" onClick={() => move(-1)} aria-label="Imagen anterior">‹</button><button className="gallery-arrow gallery-next" onClick={() => move(1)} aria-label="Imagen siguiente">›</button><span className="gallery-count">{selected + 1} / {images.length}</span></>}
    </div>
    {images.length > 1 && <div className="product-thumbnails" aria-label="Imágenes del producto">{images.map((image, index) => <button key={`${image.url}-${index}`} className={selected === index ? 'selected' : ''} onClick={() => setSelected(index)} aria-label={`Ver imagen ${index + 1}`} aria-pressed={selected === index} style={{ backgroundImage: `url("${image.url}")` }}/>)}</div>}
  </div>;
}
