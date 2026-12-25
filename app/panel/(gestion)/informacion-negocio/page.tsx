import { panelData, requirePanelModule } from '@/lib/panel-api';
import { type Business } from '@/lib/strapi';
import { BusinessForm } from './form';

export default async function BusinessPage() {
  await requirePanelModule('informacionNegocio');
  const business = await panelData<(Business & { updatedAt: string }) | null>('/admin/negocio?status=draft');
  return <BusinessForm key={business?.updatedAt} business={business} />;
}
