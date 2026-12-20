import { notFound } from 'next/navigation';
import { CatalogForm, type CatalogEntry } from '../../../catalog-form';
import { panelData, requirePanelModule } from '@/lib/panel-api';
export default async function EditarCategoriaPage({ params, searchParams }: { params: Promise<{ documentId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePanelModule('categorias');
  const { documentId } = await params;
  const query = await searchParams;
  let entry: CatalogEntry;
  try { entry = await panelData<CatalogEntry>(`/admin/categorias/${encodeURIComponent(documentId)}?status=${query.status === 'published' ? 'published' : 'draft'}`); } catch { notFound(); }
  return <CatalogForm kind="categorias" entry={entry} publishAfterSave={query.publishAfterSave === 'true'}/>;
}
