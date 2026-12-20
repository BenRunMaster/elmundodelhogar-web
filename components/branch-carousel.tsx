'use client';

import { useEffect, useState } from 'react';

export type BranchCarouselItem = { name: string; city: string; image: string | null };

export default function BranchCarousel({ items }: { items: BranchCarouselItem[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % items.length), 4500);
    return () => window.clearInterval(timer);
  }, [items.length]);

  if (!items.length) return <div className="branch-carousel-empty">Pronto compartiremos las fotos de nuestras sucursales.</div>;

  return <div className="branch-carousel" aria-label="Sucursales">
    {items.map((item, index) => <div
      className={`branch-carousel-slide${index === active ? ' is-active' : ''}`}
      key={`${item.name}-${index}`}
      aria-hidden={index !== active}
    >
      {item.image ? <><span className="branch-carousel-backdrop" style={{ backgroundImage: `url("${item.image}")` }}/><span className="branch-carousel-image-frame"><img src={item.image} alt={`Fachada de ${item.name}`} loading={index === 0 ? 'eager' : 'lazy'}/></span></> : <span className="branch-carousel-placeholder">Foto de sucursal próximamente</span>}
      <span className="branch-carousel-caption"><strong>{item.name}</strong><em>{item.city}</em></span>
    </div>)}
    {items.length > 1 && <div className="branch-carousel-indicators" aria-hidden="true">{items.map((item, index) => <span className={index === active ? 'is-active' : ''} key={`${item.name}-indicator`}/>)}</div>}
  </div>;
}
