import Link from 'next/link';
import Image from 'next/image';
import { publishAction, unpublishAction } from '@/app/panel/catalog-actions';
import { ProductRowActions } from '@/components/product-row-actions';
import { ProductFilters } from '@/components/product-filters';
import { CategoryFilters } from '@/components/category-filters';
import { CategoryRowActions } from '@/components/category-row-actions';
import { CategoryIcon } from '@/components/category-icon';
import { BrandFilters } from '@/components/brand-filters';
import { BrandRowActions } from '@/components/brand-row-actions';
import { PanelFeedback } from '@/components/panel-feedback';
import { imageUrl, unwrap, type Media, type Relation } from '@/lib/strapi';

type Row = {
  documentId: string; nombre: string; publishedAt?: string | null; estaPublicado?: boolean; activo?: boolean; visiblePublico?: boolean; destacado?: boolean; icono?: string;
  codigoInterno?: string; categoria?: { nombre?: string } | null; marca?: { nombre?: string } | null;
  precio?: number | string | null; mostrarPrecio?: boolean; descripcion?: string; cantidadProductos?: number;
  imagenPrincipal?: Relation<Media>; logo?: Relation<Media>; iconoImagen?: Relation<Media>;
};
type Option = { documentId: string; nombre: string };
type Pagination = { page: number; pageSize: number; pageCount: number; total: number };
type ProductFilters = { categoria: string; marca: string; activo: string };

export function CatalogList({ kind, title, description, data, pagination, status, q, categories = [], brands = [], filters = { categoria: '', marca: '', activo: '' }, saved = false }: {
  kind: 'productos' | 'categorias' | 'marcas'; title: string; description: string;
  data: Row[]; pagination?: Pagination; status: string; q: string;
  categories?: Option[]; brands?: Option[]; filters?: ProductFilters;
  saved?: boolean;
}) {
  const singular = kind === 'productos' ? 'producto' : kind === 'marcas' ? 'marca' : 'categoría';
  const pageHref = (page: number) => {
    const params = new URLSearchParams({ status, page: String(page) });
    if (q) params.set('q', q);
    if (filters.categoria) params.set('categoria', filters.categoria);
    if (filters.marca) params.set('marca', filters.marca);
    if (filters.activo) params.set('activo', filters.activo);
    return `?${params.toString()}`;
  };
  const categoryHref = (page: number) => {
    const params = new URLSearchParams({ page: String(page) });
    if (q) params.set('q', q);
    if (filters.activo) params.set('activo', filters.activo);
    return `?${params.toString()}`;
  };
  const brandHref = (page: number) => {
    const params = new URLSearchParams({ page: String(page) });
    if (q) params.set('q', q);
    if (filters.activo) params.set('activo', filters.activo);
    return `?${params.toString()}`;
  };

  return <div className={`panel-catalog-page ${kind === 'productos' ? 'product-list-page' : ''}`}>
    <PanelFeedback show={saved} variant="success" title={kind === 'categorias' ? 'Categoría guardada correctamente' : kind === 'marcas' ? 'Marca guardada correctamente' : 'Producto guardado correctamente'}/>
    <div className="panel-page-heading panel-catalog-heading">
      <div><span>CATÁLOGO</span><h1>{title}</h1><p>{description}</p></div>
      <Link className="panel-catalog-primary" href={`/panel/${kind}/nuevo`}>＋ Nuevo {singular}</Link>
    </div>

    {kind === 'productos' ? <>
      <ProductFilters key={`${q}|${filters.categoria}|${filters.marca}|${filters.activo}`} categories={categories} brands={brands} q={q} filters={filters}/>
      <div className="panel-product-table-wrap">
        <table className="panel-product-table">
          <thead><tr><th>Imagen</th><th>Producto</th><th>Código</th><th>Categoría</th><th>Marca</th><th>Precio</th><th>Destacado</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{data.map((item) => {
            const src = imageUrl(unwrap(item.imagenPrincipal));
            const isPubliclyActive = item.visiblePublico ?? Boolean(item.activo && item.publishedAt);
            return <tr key={item.documentId}>
              <td>{src ? <Image className="panel-product-thumb" src={src} alt="" width={54} height={54} unoptimized/> : <span className="panel-product-thumb panel-product-placeholder" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 8.5 4.7v8.6L12 21l-8.5-4.7V7.7L12 3Z"/><path d="m3.8 7.8 8.2 4.6 8.2-4.6M12 12.4V21"/></svg></span>}</td>
              <td><strong className="panel-product-name">{item.nombre}</strong>{item.destacado && <span className="panel-product-featured">Destacado</span>}</td>
              <td className="panel-product-code">{item.codigoInterno || '—'}</td>
              <td>{item.categoria?.nombre || '—'}</td><td>{item.marca?.nombre || '—'}</td>
              <td>{item.mostrarPrecio === false ? <span className="panel-product-muted">Oculto</span> : item.precio == null ? '—' : `$${Number(item.precio).toFixed(2)}`}</td>
              <td><span className={`panel-product-flag ${item.destacado ? 'is-on' : ''}`}>{item.destacado ? 'Sí' : 'No'}</span></td>
              <td><span className={`panel-catalog-status ${isPubliclyActive ? 'is-active' : 'is-inactive'}`}>{isPubliclyActive ? 'Activo' : 'Inactivo'}</span></td>
              <td><ProductRowActions id={item.documentId} name={item.nombre} active={isPubliclyActive} status={status}/></td>
            </tr>;
          })}
          {!data.length && <tr><td colSpan={9} className="panel-catalog-empty"><b>No hay productos en esta vista</b><span>Probá cambiar los filtros o crear un producto.</span></td></tr>}</tbody>
        </table>
        <div className="panel-catalog-pagination"><span>Mostrando {pagination?.total ? (pagination.page - 1) * pagination.pageSize + 1 : 0}–{pagination ? Math.min(pagination.page * pagination.pageSize, pagination.total) : data.length} de {pagination?.total ?? data.length} productos</span>{pagination && pagination.pageCount > 1 && <nav aria-label="Paginación de productos"><div>{pagination.page > 1 && <Link href={pageHref(pagination.page - 1)} aria-label="Página anterior">‹</Link>}<span>{pagination.page}</span>{pagination.page < pagination.pageCount && <Link href={pageHref(pagination.page + 1)} aria-label="Página siguiente">›</Link>}</div></nav>}</div>
      </div>
      {status === 'draft' && <p className="panel-catalog-hint">Los cambios se guardan como borrador. Publicá el producto para reflejarlo en el sitio.</p>}
    </> : kind === 'categorias' ? <>
      <CategoryFilters key={`${q}|${filters.activo}`} q={q} active={filters.activo}/>
      <div className="panel-category-table-wrap">
        <table className="panel-category-table">
          <thead><tr><th>Categoría</th><th>Descripción</th><th>Productos</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{data.map((item) => {
            const icon = imageUrl(unwrap(item.iconoImagen));
            return <tr key={item.documentId}>
              <td><div className="panel-category-name">{icon ? <Image src={icon} alt={`Ícono de ${item.nombre}`} width={44} height={44} unoptimized/> : <span className="panel-category-icon-fallback"><CategoryIcon name={item.icono}/></span>}<strong>{item.nombre}</strong></div></td>
              <td className="panel-category-description">{item.descripcion || '—'}</td>
              <td className="panel-category-count">{item.cantidadProductos ?? 0}</td>
              <td><span className={`panel-category-state ${item.activo ? 'is-active' : 'is-inactive'}`}>{item.activo ? 'Activa' : 'Inactiva'}</span></td>
              <td><CategoryRowActions id={item.documentId} published={Boolean(item.estaPublicado)}/></td>
            </tr>;
          })}
          {!data.length && <tr><td colSpan={5} className="panel-catalog-empty"><b>No hay categorías en esta vista</b><span>Probá cambiar la búsqueda o el estado.</span></td></tr>}</tbody>
        </table>
        <div className="panel-catalog-pagination"><span>Mostrando {pagination?.total ? (pagination.page - 1) * pagination.pageSize + 1 : 0}–{pagination ? Math.min(pagination.page * pagination.pageSize, pagination.total) : data.length} de {pagination?.total ?? data.length} categorías</span>{pagination && pagination.pageCount > 1 && <nav aria-label="Paginación de categorías"><div>{pagination.page > 1 && <Link href={categoryHref(pagination.page - 1)} aria-label="Página anterior">‹</Link>}<span>{pagination.page}</span>{pagination.page < pagination.pageCount && <Link href={categoryHref(pagination.page + 1)} aria-label="Página siguiente">›</Link>}</div></nav>}</div>
      </div>
    </> : kind === 'marcas' ? <>
      <BrandFilters key={`${q}|${filters.activo}`} q={q} active={filters.activo}/>
      <div className="panel-category-table-wrap">
        <table className="panel-category-table panel-brand-table">
          <thead><tr><th>Nombre de la marca</th><th>Descripción</th><th>Productos</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{data.map((item) => {
            const published = item.estaPublicado ?? Boolean(item.publishedAt);
            return <tr key={item.documentId}>
              <td><strong className="panel-brand-name">{item.nombre}</strong></td>
              <td className="panel-category-description">{item.descripcion || '—'}</td>
              <td className="panel-category-count">{item.cantidadProductos ?? 0}</td>
              <td><span className={`panel-category-state ${item.activo ? 'is-active' : 'is-inactive'}`}>{item.activo ? 'Activa' : 'Inactiva'}</span></td>
              <td><BrandRowActions id={item.documentId} published={published}/></td>
            </tr>;
          })}
          {!data.length && <tr><td colSpan={5} className="panel-catalog-empty"><b>No hay marcas en esta vista</b><span>Probá cambiar la búsqueda o el estado.</span></td></tr>}</tbody>
        </table>
        <div className="panel-catalog-pagination"><span>Mostrando {pagination?.total ? (pagination.page - 1) * pagination.pageSize + 1 : 0}–{pagination ? Math.min(pagination.page * pagination.pageSize, pagination.total) : data.length} de {pagination?.total ?? data.length} marcas</span>{pagination && pagination.pageCount > 1 && <nav aria-label="Paginación de marcas"><div>{pagination.page > 1 && <Link href={brandHref(pagination.page - 1)} aria-label="Página anterior">‹</Link>}<span>{pagination.page}</span>{pagination.page < pagination.pageCount && <Link href={brandHref(pagination.page + 1)} aria-label="Página siguiente">›</Link>}</div></nav>}</div>
      </div>
    </> : <>
      <form className="panel-catalog-filters" method="get">
        <label className="panel-catalog-search"><span aria-hidden="true">⌕</span><input name="q" defaultValue={q} placeholder={`Buscar ${singular} por nombre…`} /></label>
        <label>Estado<select name="status" defaultValue={status}><option value="published">Publicados</option><option value="draft">Borradores</option></select></label>
        <button className="panel-catalog-secondary" type="submit">Filtrar</button>
      </form>
      <div className="panel-catalog-table-wrap"><table className="panel-catalog-table"><thead><tr><th>{kind === 'marcas' ? 'Logo' : 'Ícono'}</th><th>Nombre</th><th>Descripción</th><th>Productos</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>{data.map((item) => { const media = kind === 'marcas' ? item.logo : item.iconoImagen; const src = imageUrl(unwrap(media)); return <tr key={item.documentId}><td>{src ? <Image className="panel-catalog-thumb" src={src} alt="" width={48} height={48} unoptimized/> : <span className="panel-catalog-thumb panel-catalog-placeholder">◇</span>}</td><td><b>{item.nombre}</b></td><td>{item.descripcion || '—'}</td><td>{item.cantidadProductos ?? 0}</td><td><span className={`panel-catalog-status ${item.activo ? 'is-active' : 'is-inactive'}`}>{item.activo ? 'Activo' : 'Inactivo'}</span></td><td><div className="panel-catalog-actions"><Link className="panel-catalog-secondary" href={`/panel/${kind}/${item.documentId}/editar?status=${status}`}>Editar</Link>{item.publishedAt ? <form action={unpublishAction}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={item.documentId}/><button className="panel-catalog-secondary" type="submit">Retirar</button></form> : <form action={publishAction}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={item.documentId}/><button className="panel-catalog-secondary" type="submit">Publicar</button></form>}</div></td></tr>})}
        {!data.length && <tr><td colSpan={6} className="panel-catalog-empty"><b>No hay {singular} en esta vista</b><span>Probá cambiar el estado o crear un nuevo registro.</span></td></tr>}</tbody></table></div>
      <div className="panel-catalog-pagination"><span>Mostrando {pagination?.total ? (pagination.page - 1) * pagination.pageSize + 1 : 0}–{pagination ? Math.min(pagination.page * pagination.pageSize, pagination.total) : data.length} de {pagination?.total ?? data.length} {kind}</span>{pagination && pagination.pageCount > 1 && <div>{pagination.page > 1 && <Link href={`?q=${encodeURIComponent(q)}&status=${status}&page=${pagination.page - 1}`}>← Anterior</Link>}<span>Página {pagination.page} de {pagination.pageCount}</span>{pagination.page < pagination.pageCount && <Link href={`?q=${encodeURIComponent(q)}&status=${status}&page=${pagination.page + 1}`}>Siguiente →</Link>}</div>}</div>
    </>}
  </div>;
}
