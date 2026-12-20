'use client';

import { useEffect, useState } from 'react';
import { ProductTile } from '@/components/product-tile';
import type { Product } from '@/lib/strapi';

const PAGE_SIZE = 4;

export function FeaturedProducts({ products }: { products: Product[] }) {
  const [page, setPage] = useState(0);
  const pages = Array.from({ length: Math.ceil(products.length / PAGE_SIZE) }, (_, index) =>
    products.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE),
  );

  useEffect(() => {
    if (pages.length < 2) return;
    const timer = window.setInterval(() => setPage((current) => (current + 1) % pages.length), 5000);
    return () => window.clearInterval(timer);
  }, [pages.length]);

  if (!products.length) return <p className="featured-products-empty">Por ahora no hay productos destacados.</p>;
  if (pages.length === 1) {
    return <div className="product-grid">{pages[0].map((product, index) => <ProductTile key={product.documentId || index} product={product}/>)}</div>;
  }

  return <div className="featured-products-carousel" aria-label="Productos destacados">
    <div className="featured-products-track" style={{ width: `${pages.length * 100}%`, transform: `translateX(-${page * 100 / pages.length}%)` }}>
      {pages.map((items, pageIndex) => <div className="featured-products-slide" style={{ flexBasis: `${100 / pages.length}%` }} key={pageIndex} aria-hidden={pageIndex !== page} inert={pageIndex !== page}>
        {items.map((product, index) => <ProductTile key={product.documentId || `${pageIndex}-${index}`} product={product}/>) }
      </div>)}
    </div>
    <div className="featured-products-controls">
      <button type="button" aria-label="Productos destacados anteriores" onClick={() => setPage((current) => (current - 1 + pages.length) % pages.length)}>‹</button>
      <div>{pages.map((_, index) => <button type="button" key={index} aria-label={`Mostrar grupo ${index + 1}`} aria-current={index === page ? 'true' : undefined} onClick={() => setPage(index)}/>)}</div>
      <button type="button" aria-label="Siguientes productos destacados" onClick={() => setPage((current) => (current + 1) % pages.length)}>›</button>
    </div>
  </div>;
}
