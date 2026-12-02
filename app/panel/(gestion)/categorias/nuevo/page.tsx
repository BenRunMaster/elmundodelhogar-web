import { CatalogForm } from '../../catalog-form';
import { requirePanelModule } from '@/lib/panel-api';
export default async function NuevaCategoriaPage() { await requirePanelModule('categorias'); return <CatalogForm kind="categorias" entry={null}/>; }
