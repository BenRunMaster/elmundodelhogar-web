import { requirePanelModule } from '@/lib/panel-api';
import { BannerForm } from '../form';
export default async function NewBanner() {
  await requirePanelModule('banners');
  return <BannerForm />;
}
