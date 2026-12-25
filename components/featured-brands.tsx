'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Brand } from '@/lib/strapi';

function getVisibleCount() {
  if (window.matchMedia('(max-width: 600px)').matches) return 2;
  if (window.matchMedia('(max-width: 900px)').matches) return 3;
  return 6;
}

export function FeaturedBrands({ brands }: { brands: Brand[] }) {
  const [visibleCount, setVisibleCount] = useState(6);
  const [containerWidth, setContainerWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => setVisibleCount(getVisibleCount());
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    const container = carouselRef.current;
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width));
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const maxIndex = Math.max(0, brands.length - visibleCount);
  const gap = 12;
  const usableWidth = containerWidth || 1200;
  const cardWidth = Math.max(0, (usableWidth - gap * (visibleCount - 1)) / visibleCount);
  useEffect(() => setIndex((current) => Math.min(current, maxIndex)), [maxIndex]);
  useEffect(() => {
    if (maxIndex < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((current) => current >= maxIndex ? 0 : current + 1), 3600);
    return () => window.clearInterval(timer);
  }, [maxIndex]);

  if (!brands.length) return <p className="featured-brands-empty">No hay marcas activas disponibles.</p>;
  if (maxIndex < 1) return <div className="brand-grid featured-brands-grid is-static">{brands.map((brand, cardIndex) => <BrandLink key={brand.documentId || cardIndex} brand={brand}/>)}</div>;

  const trackStyle: CSSProperties = {
    width: `${brands.length * cardWidth + Math.max(0, brands.length - 1) * gap}px`,
    transform: `translate3d(-${index * (cardWidth + gap)}px, 0, 0)`,
    gap,
  };
  const itemStyle: CSSProperties = { flex: `0 0 ${cardWidth}px` };
  return <div className="featured-brands-carousel" aria-label="Marcas activas" ref={carouselRef}>
    <div className="featured-brands-track" style={trackStyle}>
      {brands.map((brand, cardIndex) => <BrandLink key={brand.documentId || cardIndex} brand={brand} style={itemStyle}/>) }
    </div>
  </div>;
}

function BrandLink({ brand, style }: { brand: Brand; style?: CSSProperties }) {
  const href = brand.documentId ? `/productos?marca=${encodeURIComponent(brand.documentId)}` : '/productos';
  return <Link href={href} className="brand-tile" style={style}>{brand.nombre}</Link>;
}
