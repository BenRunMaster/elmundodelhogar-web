import { notFound } from 'next/navigation';
import { CatalogForm, type CatalogEntry } from '../../../catalog-form';
import { panelData, requirePanelModule } from '@/lib/panel-api';

export default async function EditarProductoPage({ params, searchParams }: { params: Promise<{ documentId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePanelModule('productos');
  const { documentId } = await params;
  const query = await searchParams;
  const status = query.status === 'published' ? 'published' : 'draft';
  let entry: CatalogEntry;
  try { entry = await panelData<CatalogEntry>(`/admin/productos/${encodeURIComponent(documentId)}?status=${status}`); } catch { notFound(); }
  const [categories, brands] = await Promise.all([
    panelData<{ documentId: string; nombre: string }[]>('/categorias?pagination[pageSize]=100'),
    panelData<{ documentId: string; nombre: string }[]>('/marcas?pagination[pageSize]=100'),
  ]);
  return <CatalogForm kind="productos" entry={entry} categories={categories} brands={brands} status={status} errorMessage={typeof query.error === 'string' ? query.error : ''}/>;
}
