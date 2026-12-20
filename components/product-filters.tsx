'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTransition, type FormEvent } from 'react';
import { SearchableSelect } from '@/components/searchable-select';

type Option = { documentId: string; nombre: string };
type Filters = { categoria: string; marca: string; activo: string };

export function ProductFilters({ categories, brands, q, filters }: {
  categories: Option[];
  brands: Option[];
  q: string;
  filters: Filters;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    for (const key of ['q', 'categoria', 'marca', 'activo'] as const) {
      const value = String(values.get(key) || '').trim();
      if (value) params.set(key, value);
    }
    const query = params.toString();
    startTransition(() => router.push(`/panel/productos${query ? `?${query}` : ''}`, { scroll: false }));
  }

  return <form className="panel-product-filters" onSubmit={applyFilters} aria-busy={pending}>
    <label className="panel-product-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><input name="q" defaultValue={q} placeholder="Buscar productos por nombre o código…"/><button type="submit" disabled={pending}>{pending ? 'Buscando…' : 'Buscar'}</button></label>
    <div className="panel-product-filter-row">
      <SearchableSelect name="categoria" label="Categoría" placeholder="Buscar categoría…" options={categories} defaultValue={filters.categoria}/>
      <SearchableSelect name="marca" label="Marca" placeholder="Buscar marca…" options={brands} defaultValue={filters.marca}/>
      <label>Estado<select name="activo" defaultValue={filters.activo}><option value="">Todos</option><option value="true">Activos</option><option value="false">Inactivos</option></select></label>
      <Link className="panel-product-clear-filters" href="/panel/productos" scroll={false}>Limpiar filtros</Link>
    </div>
  </form>;
}
