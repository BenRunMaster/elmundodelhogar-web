import { notFound } from 'next/navigation';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import { BannerForm } from '../../form';
export default async function EditBanner({ params }: { params: Promise<{ documentId: string }> }) {
  await requirePanelModule('banners');
  const { documentId } = await params;
  const res = await panelRequest('/admin/banners/' + encodeURIComponent(documentId) + '?status=draft');
  if (res.status === 404) notFound();
  if (!res.ok) throw Error('No se pudo cargar el banner.');
  const entry = (await res.json()).data;
  return <BannerForm key={entry.updatedAt} entry={entry} />;
}
