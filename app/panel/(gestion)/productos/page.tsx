import { CatalogList } from '../catalog-list';
import { panelData, panelRequest, requirePanelModule } from '@/lib/panel-api';

type Query = Record<string, string | string[] | undefined>;
export default async function ProductosPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePanelModule('productos');
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const status = 'published';
  const page = typeof params.page === 'string' ? Math.max(1, Number(params.page) || 1) : 1;
  const categoria = typeof params.categoria === 'string' ? params.categoria : '';
  const marca = typeof params.marca === 'string' ? params.marca : '';
  const activo = typeof params.activo === 'string' && ['true', 'false'].includes(params.activo) ? params.activo : '';
  const query = new URLSearchParams({ status, page: String(page), pageSize: '10', sort: 'updatedAt:desc' });
  if (q) query.set('q', q);
  if (categoria) query.set('categoria', categoria);
  if (marca) query.set('marca', marca);
  if (activo) query.set('activo', activo);
  const [categories, brands] = await Promise.all([
    panelData<{ documentId: string; nombre: string }[]>('/categorias?pagination[pageSize]=100&sort=nombre:asc').catch(() => []),
    panelData<{ documentId: string; nombre: string }[]>('/marcas?pagination[pageSize]=100&sort=nombre:asc').catch(() => []),
  ]);
  const response = await panelRequest(`/admin/productos?${query}`);
  const result = response.ok ? await response.json() : { data: [], meta: { pagination: { page: 1, pageSize: 10, pageCount: 0, total: 0 } } };
  return <CatalogList kind="productos" title="Productos" description="Gestioná los productos de tu catálogo. Creá, editá y controlá su disponibilidad." data={result.data || []} pagination={result.meta?.pagination} status={status} q={q} categories={categories} brands={brands} filters={{ categoria, marca, activo }} saved={params.guardado === '1'}/>;
}
