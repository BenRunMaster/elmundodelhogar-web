import { CatalogForm } from '../../catalog-form';
import { panelData, requirePanelModule } from '@/lib/panel-api';

export default async function NuevoProductoPage() {
  await requirePanelModule('productos');
  const [categories, brands] = await Promise.all([
    panelData<{ documentId: string; nombre: string }[]>('/categorias?pagination[pageSize]=100'),
    panelData<{ documentId: string; nombre: string }[]>('/marcas?pagination[pageSize]=100'),
  ]);
  return <CatalogForm kind="productos" entry={null} categories={categories} brands={brands}/>;
}
