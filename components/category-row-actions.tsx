import Link from 'next/link';
import { publishAction, unpublishAction } from '@/app/panel/catalog-actions';

export function CategoryRowActions({ id, published }: { id: string; published: boolean }) {
  return <div className="panel-category-actions">
    <Link className="panel-catalog-secondary" href={`/panel/categorias/${id}/editar?status=draft${published ? '&publishAfterSave=true' : ''}`}>Editar</Link>
    <details className="panel-product-more">
      <summary aria-label="Más acciones para la categoría">⋮</summary>
      <div className="panel-product-menu">
        {published
          ? <form action={unpublishAction}><input type="hidden" name="kind" value="categorias"/><input type="hidden" name="id" value={id}/><button type="submit">Retirar del catálogo</button></form>
          : <form action={publishAction}><input type="hidden" name="kind" value="categorias"/><input type="hidden" name="id" value={id}/><button type="submit">Publicar categoría</button></form>}
      </div>
    </details>
  </div>;
}
