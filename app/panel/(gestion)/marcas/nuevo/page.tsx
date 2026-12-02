import { CatalogForm } from '../../catalog-form';
import { requirePanelModule } from '@/lib/panel-api';
export default async function NuevaMarcaPage() { await requirePanelModule('marcas'); return <CatalogForm kind="marcas" entry={null}/>; }
