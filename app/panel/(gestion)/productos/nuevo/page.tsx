import { CatalogForm } from '../../catalog-form';
import { panelData, requirePanelModule } from '@/lib/panel-api';

export default async function NuevoProductoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requirePanelModule('productos');
  const query = await searchParams;
  const [categories, brands] = await Promise.all([
    panelData<{ documentId: string; nombre: string }[]>('/categorias?pagination[pageSize]=100'),
    panelData<{ documentId: string; nombre: string }[]>('/marcas?pagination[pageSize]=100'),
  ]);
  return <CatalogForm kind="productos" entry={null} categories={categories} brands={brands} errorMessage={typeof query.error === 'string' ? query.error : ''}/>;
}
