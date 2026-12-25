import { CatalogList } from '../catalog-list';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import type { Media, Relation } from '@/lib/strapi';

type Query = Record<string, string | string[] | undefined>;
type BrandRow = { documentId: string; nombre: string; descripcion?: string; activo?: boolean; publishedAt?: string | null; estaPublicado?: boolean; logo?: Relation<Media>; cantidadProductos?: number };
type BrandResponse = { data?: BrandRow[] };

export default async function MarcasPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requirePanelModule('marcas');
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const activo = typeof params.activo === 'string' && ['true', 'false'].includes(params.activo) ? params.activo : '';
  const page = typeof params.page === 'string' ? Math.max(1, Number(params.page) || 1) : 1;
  const buildQuery = (status: 'draft' | 'published') => {
    const query = new URLSearchParams({ status, page: '1', pageSize: '100', sort: 'nombre:asc' });
    if (q) query.set('q', q);
    if (activo) query.set('activo', activo);
    return `/admin/marcas?${query}`;
  };
  const [draftResponse, publishedResponse] = await Promise.all([panelRequest(buildQuery('draft')), panelRequest(buildQuery('published'))]);
  const [draftResult, publishedResult] = await Promise.all([
    draftResponse.ok ? draftResponse.json() as Promise<BrandResponse> : { data: [] },
    publishedResponse.ok ? publishedResponse.json() as Promise<BrandResponse> : { data: [] },
  ]);
  const merged = new Map<string, BrandRow>();
  for (const brand of publishedResult.data || []) merged.set(brand.documentId, { ...brand, estaPublicado: true });
  for (const brand of draftResult.data || []) {
    const published = merged.get(brand.documentId);
    merged.set(brand.documentId, { ...published, ...brand, estaPublicado: Boolean(published) });
  }
  const brands = [...merged.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const pageSize = 10;
  const pageCount = Math.ceil(brands.length / pageSize);
  const currentPage = pageCount ? Math.min(page, pageCount) : 1;
  const data = brands.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return <CatalogList kind="marcas" title="Marcas" description="Administrá las marcas asociadas a los productos." data={data} pagination={{ page: currentPage, pageSize, pageCount, total: brands.length }} status="draft" q={q} filters={{ categoria: '', marca: '', activo }} saved={params.guardado === '1'}/>;
}
