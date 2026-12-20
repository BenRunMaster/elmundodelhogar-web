'use client';

import { useRouter } from 'next/navigation';
import { useTransition, type FormEvent } from 'react';

export function CategoryFilters({ q, active }: { q: string; active: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    const query = String(values.get('q') || '').trim();
    const status = String(values.get('activo') || '');
    if (query) params.set('q', query);
    if (status) params.set('activo', status);
    const search = params.toString();
    startTransition(() => router.push(`/panel/categorias${search ? `?${search}` : ''}`, { scroll: false }));
  }

  return <form className="panel-category-filters" onSubmit={apply} aria-busy={pending}>
    <label className="panel-category-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg><input name="q" defaultValue={q} placeholder="Buscar categoría por nombre…"/><button type="submit" disabled={pending}>{pending ? 'Buscando…' : 'Buscar'}</button></label>
    <label className="panel-category-status-filter"><span>Estado</span><select name="activo" defaultValue={active}><option value="">Todos</option><option value="true">Activas</option><option value="false">Inactivas</option></select></label>
  </form>;
}
