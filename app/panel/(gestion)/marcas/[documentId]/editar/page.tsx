import { notFound } from 'next/navigation';
import { CatalogForm, type CatalogEntry } from '../../../catalog-form';
import { panelData, requirePanelModule } from '@/lib/panel-api';
export default async function EditarMarcaPage({ params, searchParams }: { params: Promise<{ documentId: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePanelModule('marcas');
  const { documentId } = await params;
  const query = await searchParams;
  let entry: CatalogEntry;
  try { entry = await panelData<CatalogEntry>(`/admin/marcas/${encodeURIComponent(documentId)}?status=${query.status === 'published' ? 'published' : 'draft'}`); } catch { notFound(); }
  return <CatalogForm kind="marcas" entry={entry}/>;
}
