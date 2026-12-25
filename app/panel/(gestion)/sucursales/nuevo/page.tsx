import { requirePanelModule } from '@/lib/panel-api';
import { BranchForm } from '../form';

export default async function NewBranch() {
  await requirePanelModule('sucursales');
  return <BranchForm />;
}
