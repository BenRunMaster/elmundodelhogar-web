import Link from 'next/link';
import Image from 'next/image';
import { saveCatalogAction } from '@/app/panel/catalog-actions';
import { imageUrl, unwrap, type Media, type Product, type Relation } from '@/lib/strapi';

type Option = { documentId: string; nombre: string };
type CatalogMedia = NonNullable<Media> & { id?: number };
export type CatalogEntry = Pick<Product, 'documentId' | 'nombre' | 'codigoInterno' | 'caracteristicas' | 'categoria' | 'marca' | 'imagenPrincipal' | 'galeria' | 'precio' | 'mostrarPrecio' | 'disponibilidad' | 'activo' | 'destacado'> & {
  descripcion?: Product['descripcion'] | string;
  icono?: string;
  iconoImagen?: Relation<CatalogMedia>;
  logo?: Relation<CatalogMedia>;
};

export function CatalogForm({ kind, entry, categories = [], brands = [] }: { kind: 'productos' | 'categorias' | 'marcas'; entry: CatalogEntry | null; categories?: Option[]; brands?: Option[] }) {
  const singular = kind === 'productos' ? 'producto' : kind === 'categorias' ? 'categoría' : 'marca';
  const features = Array.isArray(entry?.caracteristicas) ? entry.caracteristicas.map((item: { nombre?: string; valor?: string }) => `${item.nombre || ''}${item.valor ? ` | ${item.valor}` : ''}`).join('\n') : '';
  const description = kind === 'productos' && Array.isArray(entry?.descripcion) ? entry.descripcion.flatMap((block) => block.children || []).map((child) => child.text || '').join('') : typeof entry?.descripcion === 'string' ? entry.descripcion : '';
  const currentCover = imageUrl(entry?.imagenPrincipal);
  const currentLogo = imageUrl(kind === 'marcas' ? entry?.logo : entry?.iconoImagen);
  const galleryValue = entry?.galeria;
  const currentGallery = (Array.isArray(galleryValue) ? galleryValue : galleryValue && 'data' in galleryValue ? galleryValue.data || [] : []).map((media) => unwrap<CatalogMedia>(media)).filter((media): media is CatalogMedia => Boolean(media));
  return <div className="panel-catalog-page">
    <Link className="panel-catalog-back" href={`/panel/${kind}`}>← Volver a {kind}</Link>
    <div className="panel-page-heading"><span>CATÁLOGO</span><h1>{entry ? 'Editar' : 'Nuevo'} {singular}</h1><p>Completá los datos del registro. El contenido nuevo se guardará como borrador.</p></div>
    <form action={saveCatalogAction} className="panel-catalog-form">
      <input type="hidden" name="kind" value={kind}/>{entry?.documentId && <input type="hidden" name="documentId" value={entry.documentId}/>}
      <section className="panel-catalog-card"><h2>Información {kind === 'productos' ? 'del producto' : `de la ${singular}`}</h2>
        <label>Nombre *<input required minLength={2} name="nombre" defaultValue={entry?.nombre || ''}/></label>
        {kind === 'productos' && <><label>Código interno *<input required minLength={2} name="codigoInterno" defaultValue={entry?.codigoInterno || ''}/></label><div className="panel-catalog-two"><label>Categoría *<select required name="categoria" defaultValue={(entry?.categoria as Option | null)?.documentId || ''}><option value="">Seleccioná una categoría</option>{categories.map((x) => <option key={x.documentId} value={x.documentId}>{x.nombre}</option>)}</select></label><label>Marca *<select required name="marca" defaultValue={(entry?.marca as Option | null)?.documentId || ''}><option value="">Seleccioná una marca</option>{brands.map((x) => <option key={x.documentId} value={x.documentId}>{x.nombre}</option>)}</select></label></div><div className="panel-catalog-two"><label>Precio<input type="number" name="precio" min="0" step="0.01" defaultValue={entry?.precio ?? ''}/></label><label>Disponibilidad<select name="disponibilidad" defaultValue={entry?.disponibilidad || 'Disponible'}><option>Disponible</option><option>Consultar en tienda</option></select></label></div></>}
        {kind === 'categorias' && <label>Ícono (nombre o clase opcional)<input name="icono" defaultValue={entry?.icono || ''}/></label>}
        <label>Descripción<textarea name="descripcion" rows={kind === 'productos' ? 5 : 4} defaultValue={description}/></label>
        {kind === 'productos' && <label>Características (una por línea; podés separar nombre y valor con |)<textarea name="caracteristicas" rows={5} defaultValue={features} placeholder={'Ahorro de energía | Sí\nCapacidad | 14 pies'}/></label>}
      </section>
      {kind === 'productos' && <section className="panel-catalog-card"><h2>Imágenes del producto</h2>{currentCover && <Image className="panel-catalog-cover-preview" src={currentCover} alt="Imagen principal actual" width={660} height={500} unoptimized/>}<label>Imagen principal<input type="file" name="imagenPrincipal" accept="image/*"/></label><label>Galería (hasta cuatro adicionales)<input type="file" name="galeria" accept="image/*" multiple/></label>{currentGallery.length > 0 && <><input type="hidden" name="tieneGaleriaActual" value="true"/><div className="panel-catalog-gallery-current">{currentGallery.map((image) => { const src = imageUrl(image); return <label key={image.id}><input type="checkbox" name="galeriaActual" value={image.id} defaultChecked/><Image src={src || ''} alt={image.alternativeText || 'Imagen de galería'} width={66} height={66} unoptimized/><span>Conservar</span></label>})}</div></>}<small className="panel-catalog-muted">JPG, PNG o WebP; máximo 10 MB por archivo. Las imágenes se guardan en el Media Library.</small></section>}
      {kind !== 'productos' && <section className="panel-catalog-card"><h2>{kind === 'marcas' ? 'Logo de la marca' : 'Ícono de categoría'}</h2>{currentLogo && <Image className="panel-catalog-logo-preview" src={currentLogo} alt="Imagen actual" width={360} height={200} unoptimized/>}<label>Seleccionar imagen<input type="file" name={kind === 'marcas' ? 'logo' : 'iconoImagen'} accept="image/*"/></label><small className="panel-catalog-muted">JPG, PNG o WebP; máximo 10 MB.</small></section>}
      <section className="panel-catalog-card"><h2>Estado y publicación</h2><label className="panel-catalog-check"><input type="checkbox" name="activo" defaultChecked={entry?.activo ?? true}/> Registro activo y visible en el catálogo</label>
        {kind === 'productos' && <><label className="panel-catalog-check"><input type="checkbox" name="mostrarPrecio" defaultChecked={entry?.mostrarPrecio ?? true}/> Mostrar precio al público</label><label className="panel-catalog-check"><input type="checkbox" name="destacado" defaultChecked={entry?.destacado ?? false}/> Mostrar como destacado en inicio</label></>}
        <div className="panel-catalog-form-actions"><Link className="panel-catalog-secondary" href={`/panel/${kind}`}>Cancelar</Link><button className="panel-catalog-primary" type="submit">Guardar {singular}</button></div>
      </section>
    </form>
  </div>;
}
