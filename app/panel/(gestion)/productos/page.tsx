import { CatalogList } from '../catalog-list';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';

type Query = Record<string, string | string[] | undefined>;
export default async function ProductosPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePanelModule('productos');
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const status = params.status === 'published' ? 'published' : 'draft';
  const page = typeof params.page === 'string' ? Math.max(1, Number(params.page) || 1) : 1;
  const query = new URLSearchParams({ status, page: String(page), pageSize: '10', sort: 'updatedAt:desc' });
  if (q) query.set('q', q);
  if (typeof params.activo === 'string' && params.activo) query.set('activo', params.activo);
  const response = await panelRequest(`/admin/productos?${query}`);
  const result = response.ok ? await response.json() : { data: [], meta: { pagination: { page: 1, pageSize: 10, pageCount: 0, total: 0 } } };
  return <CatalogList kind="productos" title="Productos" description="Administrá el catálogo, la publicación y la disponibilidad de tus productos." data={result.data || []} pagination={result.meta?.pagination} status={status} q={q}/>;
}
