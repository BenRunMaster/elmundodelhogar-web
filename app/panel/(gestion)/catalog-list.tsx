import Link from 'next/link';
import Image from 'next/image';
import { publishAction, unpublishAction } from '@/app/panel/catalog-actions';
import { imageUrl, unwrap, type Media, type Relation } from '@/lib/strapi';

type Row = {
  documentId: string; nombre: string; publishedAt?: string | null; activo?: boolean; destacado?: boolean;
  codigoInterno?: string; categoria?: { nombre?: string } | null; marca?: { nombre?: string } | null;
  precio?: number | string | null; mostrarPrecio?: boolean; descripcion?: string; cantidadProductos?: number;
  imagenPrincipal?: Relation<Media>; logo?: Relation<Media>; iconoImagen?: Relation<Media>;
};

export function CatalogList({ kind, title, description, data, pagination, status, q }: {
  kind: 'productos' | 'categorias' | 'marcas'; title: string; description: string;
  data: Row[]; pagination?: { page: number; pageSize: number; pageCount: number; total: number };
  status: string; q: string;
}) {
  const singular = kind === 'productos' ? 'producto' : kind === 'categorias' ? 'categoría' : 'marca';
  return <div className="panel-catalog-page">
    <div className="panel-page-heading panel-catalog-heading"><div><span>CATÁLOGO</span><h1>{title}</h1><p>{description}</p></div><Link className="panel-catalog-primary" href={`/panel/${kind}/nuevo`}>＋ Nuevo {singular}</Link></div>
    <form className="panel-catalog-filters" method="get">
      <label className="panel-catalog-search"><span aria-hidden="true">⌕</span><input name="q" defaultValue={q} placeholder={`Buscar ${singular} por nombre${kind === 'productos' ? ' o código' : ''}…`} /></label>
      <label>Estado<select name="status" defaultValue={status}><option value="published">Publicados</option><option value="draft">Borradores</option></select></label>
      {kind === 'productos' && <label>Visibilidad<select name="activo"><option value="">Todos</option><option value="true">Activos</option><option value="false">Inactivos</option></select></label>}
      <button className="panel-catalog-secondary" type="submit">Filtrar</button>
    </form>
    <div className="panel-catalog-table-wrap"><table className="panel-catalog-table"><thead><tr><th>{kind === 'productos' ? 'Imagen' : kind === 'marcas' ? 'Logo' : 'Ícono'}</th><th>{kind === 'productos' ? 'Producto' : 'Nombre'}</th>{kind === 'productos' && <><th>Código</th><th>Categoría</th><th>Marca</th><th>Precio</th></>}{kind !== 'productos' && <><th>Descripción</th><th>Productos</th></>}<th>Estado</th><th>Acciones</th></tr></thead>
      <tbody>{data.map((item) => { const media = kind === 'productos' ? item.imagenPrincipal : kind === 'marcas' ? item.logo : item.iconoImagen; const src = imageUrl(unwrap(media)); return <tr key={item.documentId}><td>{src ? <Image className="panel-catalog-thumb" src={src} alt="" width={48} height={48} unoptimized/> : <span className="panel-catalog-thumb panel-catalog-placeholder">◇</span>}</td><td><b>{item.nombre}</b>{kind === 'productos' && item.destacado && <span className="panel-catalog-tag">Destacado</span>}</td>{kind === 'productos' && <><td>{item.codigoInterno}</td><td>{item.categoria?.nombre || '—'}</td><td>{item.marca?.nombre || '—'}</td><td>{item.mostrarPrecio === false ? 'Oculto' : item.precio == null ? '—' : `$${Number(item.precio).toFixed(2)}`}</td></>}{kind !== 'productos' && <><td>{item.descripcion || '—'}</td><td>{item.cantidadProductos ?? 0}</td></>}<td><span className={`panel-catalog-status ${item.activo ? 'is-active' : 'is-inactive'}`}>{item.activo ? 'Activo' : 'Inactivo'}</span><small className="panel-catalog-publication">{item.publishedAt ? 'Publicado' : 'Borrador'}</small></td><td><div className="panel-catalog-actions"><Link className="panel-catalog-secondary" href={`/panel/${kind}/${item.documentId}/editar?status=${status}`}>Editar</Link>{item.publishedAt ? <form action={unpublishAction}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={item.documentId}/><button className="panel-catalog-secondary" type="submit">Retirar</button></form> : <form action={publishAction}><input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={item.documentId}/><button className="panel-catalog-secondary" type="submit">Publicar</button></form>}</div></td></tr>})}
      {!data.length && <tr><td colSpan={kind === 'productos' ? 8 : 6} className="panel-catalog-empty"><b>No hay {singular} en esta vista</b><span>Probá cambiar el estado o crear un nuevo registro.</span></td></tr>}</tbody></table></div>
    <div className="panel-catalog-pagination"><span>Mostrando {pagination?.total ? (pagination.page - 1) * pagination.pageSize + 1 : 0}–{pagination ? Math.min(pagination.page * pagination.pageSize, pagination.total) : data.length} de {pagination?.total ?? data.length} {kind}</span>{pagination && pagination.pageCount > 1 && <div>{pagination.page > 1 && <Link href={`?q=${encodeURIComponent(q)}&status=${status}&page=${pagination.page - 1}`}>← Anterior</Link>}<span>Página {pagination.page} de {pagination.pageCount}</span>{pagination.page < pagination.pageCount && <Link href={`?q=${encodeURIComponent(q)}&status=${status}&page=${pagination.page + 1}`}>Siguiente →</Link>}</div>}</div>
    {kind === 'productos' && status === 'draft' && <p className="panel-catalog-hint">Los cambios de edición se guardan como borrador. Publicá el registro para reflejarlo en el sitio.</p>}
  </div>;
}
