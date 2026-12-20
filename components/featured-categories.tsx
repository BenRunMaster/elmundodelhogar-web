'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CategoryIcon } from '@/components/category-icon';
import { imageUrl, unwrap, type Category } from '@/lib/strapi';

const PAGE_SIZE = 8;

export function FeaturedCategories({ categories }: { categories: Category[] }) {
  const [page, setPage] = useState(0);
  const pages = Array.from({ length: Math.ceil(categories.length / PAGE_SIZE) }, (_, index) =>
    categories.slice(index * PAGE_SIZE, (index + 1) * PAGE_SIZE),
  );

  useEffect(() => {
    if (pages.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setPage((current) => (current + 1) % pages.length), 5000);
    return () => window.clearInterval(timer);
  }, [pages.length]);

  if (!categories.length) return <p className="featured-categories-empty">No hay categorías activas disponibles.</p>;
  if (pages.length === 1) {
    return <div className="featured-categories-grid is-static">{pages[0].map((category, index) => <CategoryLink key={category.documentId || index} category={category}/>)}</div>;
  }

  return <div className="featured-categories-carousel" aria-label="Todas las categorías activas">
    <div className="featured-categories-grid" key={page}>
      {pages[page].map((category, index) => <CategoryLink key={category.documentId || `${page}-${index}`} category={category}/>) }
    </div>
    <div className="featured-categories-controls">
      <button type="button" aria-label="Categorías anteriores" onClick={() => setPage((current) => (current - 1 + pages.length) % pages.length)}>‹</button>
      <div aria-label="Grupos de categorías">{pages.map((_, index) => <button type="button" key={index} aria-label={`Mostrar grupo ${index + 1}`} aria-current={index === page ? 'true' : undefined} onClick={() => setPage(index)}/>)}</div>
      <button type="button" aria-label="Siguientes categorías" onClick={() => setPage((current) => (current + 1) % pages.length)}>›</button>
    </div>
  </div>;
}

function CategoryLink({ category }: { category: Category }) {
  const icon = imageUrl(unwrap(category.iconoImagen));
  const href = category.documentId ? `/productos?categoria=${encodeURIComponent(category.documentId)}` : '/productos';
  return <Link className="category-item" href={href}>
    <span className="category-icon-wrap">{icon ? <Image src={icon} alt={`Ícono de ${category.nombre || 'categoría'}`} fill sizes="84px" unoptimized/> : <CategoryIcon name={category.icono}/>}</span>
    <strong>{category.nombre}</strong>
  </Link>;
}
