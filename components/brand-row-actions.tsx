import Link from 'next/link';
import { publishAction, unpublishAction } from '@/app/panel/catalog-actions';

export function BrandRowActions({ id, published }: { id: string; published: boolean }) {
  return <div className="panel-category-actions">
    <Link className="panel-catalog-secondary" href={`/panel/marcas/${id}/editar?status=draft`}>Editar</Link>
    <details className="panel-product-more">
      <summary aria-label="Más acciones para la marca">⋮</summary>
      <div className="panel-product-menu">
        {published
          ? <form action={unpublishAction}><input type="hidden" name="kind" value="marcas"/><input type="hidden" name="id" value={id}/><button type="submit">Retirar del catálogo</button></form>
          : <form action={publishAction}><input type="hidden" name="kind" value="marcas"/><input type="hidden" name="id" value={id}/><button type="submit">Publicar marca</button></form>}
      </div>
    </details>
  </div>;
}
