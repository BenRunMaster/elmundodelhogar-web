import { notFound } from 'next/navigation';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import { BranchForm } from '../../form';

export default async function EditBranch({ params }: { params: Promise<{ documentId: string }> }) {
  await requirePanelModule('sucursales');
  const { documentId } = await params;
  const response = await panelRequest(
    '/admin/sucursales/' + encodeURIComponent(documentId) + '?status=draft',
  );
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('No se pudo cargar la sucursal.');
  return <BranchForm entry={(await response.json()).data} />;
}
