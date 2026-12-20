import { CatalogList } from '../catalog-list';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import type { Media, Relation } from '@/lib/strapi';

type Query = Record<string, string | string[] | undefined>;
type CategoryRow = { documentId: string; nombre: string; descripcion?: string; activo?: boolean; publishedAt?: string | null; estaPublicado?: boolean; icono?: string; iconoImagen?: Relation<Media>; cantidadProductos?: number };
type CategoryResponse = { data?: CategoryRow[]; meta?: { pagination?: { total?: number } } };
const PAGE_SIZE = 10;

export default async function CategoriasPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePanelModule('categorias');
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const activo = typeof params.activo === 'string' && ['true', 'false'].includes(params.activo) ? params.activo : '';
  const page = typeof params.page === 'string' ? Math.max(1, Number(params.page) || 1) : 1;
  const buildQuery = (status: 'draft' | 'published') => {
    const query = new URLSearchParams({ status, page: '1', pageSize: '100', sort: 'nombre:asc' });
    if (q) query.set('q', q);
    if (activo) query.set('activo', activo);
    return `/admin/categorias?${query}`;
  };
  const [draftResponse, publishedResponse] = await Promise.all([
    panelRequest(buildQuery('draft')),
    panelRequest(buildQuery('published')),
  ]);
  const [draftResult, publishedResult] = await Promise.all([
    draftResponse.ok ? draftResponse.json() as Promise<CategoryResponse> : { data: [] },
    publishedResponse.ok ? publishedResponse.json() as Promise<CategoryResponse> : { data: [] },
  ]);

  const merged = new Map<string, CategoryRow>();
  for (const category of publishedResult.data || []) merged.set(category.documentId, { ...category, estaPublicado: true });
  for (const category of draftResult.data || []) {
    const published = merged.get(category.documentId);
    merged.set(category.documentId, { ...published, ...category, estaPublicado: Boolean(published) });
  }
  const allCategories = [...merged.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const total = allCategories.length;
  const pageCount = Math.ceil(total / PAGE_SIZE);
  const currentPage = pageCount ? Math.min(page, pageCount) : 1;
  const data = allCategories.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return <CatalogList kind="categorias" title="Categorías" description="Administrá las categorías del catálogo de productos." data={data} pagination={{ page: currentPage, pageSize: PAGE_SIZE, pageCount, total }} status="draft" q={q} filters={{ categoria: '', marca: '', activo }} saved={params.guardado === '1'}/>;
}
