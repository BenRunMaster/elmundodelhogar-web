'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useActionState, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { saveCatalogAction, saveProductCatalogAction, type ProductSaveState } from '@/app/panel/catalog-actions';
import { imageUrl, unwrap, type Media, type Product, type Relation } from '@/lib/strapi';
import { PanelIcon } from '@/components/panel-shell';
import { CategoryIcon } from '@/components/category-icon';
import { SearchableSelect } from '@/components/searchable-select';
import { PanelFeedback } from '@/components/panel-feedback';
import Swal from 'sweetalert2';

type Option = { documentId: string; nombre: string };
type CatalogMedia = NonNullable<Media> & { id?: number };
export type CatalogEntry = Pick<Product, 'documentId' | 'nombre' | 'codigoInterno' | 'caracteristicas' | 'categoria' | 'marca' | 'imagenPrincipal' | 'galeria' | 'precio' | 'mostrarPrecio' | 'disponibilidad' | 'activo' | 'destacado'> & {
  descripcion?: Product['descripcion'] | string;
  icono?: string;
  iconoImagen?: Relation<CatalogMedia>;
  logo?: Relation<CatalogMedia>;
};

export function CatalogForm({ kind, entry, categories = [], brands = [], status = 'draft', errorMessage = '', publishAfterSave = false }: { kind: 'productos' | 'categorias' | 'marcas'; entry: CatalogEntry | null; categories?: Option[]; brands?: Option[]; status?: 'draft' | 'published'; errorMessage?: string; publishAfterSave?: boolean }) {
  const router = useRouter();
  const [saveState, productAction, isSaving] = useActionState<ProductSaveState, FormData>(saveProductCatalogAction, null);
  const singular = kind === 'productos' ? 'producto' : kind === 'categorias' ? 'categoría' : 'marca';
  const initialFeatures = Array.isArray(entry?.caracteristicas) ? entry.caracteristicas.map((item: { nombre?: string; valor?: string }) => ({ nombre: item.nombre || '', valor: item.valor || '' })) : [];
  const description = kind === 'productos' && Array.isArray(entry?.descripcion) ? entry.descripcion.flatMap((block) => block.children || []).map((child) => child.text || '').join('') : typeof entry?.descripcion === 'string' ? entry.descripcion : '';
  const currentCover = imageUrl(entry?.imagenPrincipal);
  const currentLogo = imageUrl(kind === 'marcas' ? entry?.logo : entry?.iconoImagen);
  const [categoryIconPreview, setCategoryIconPreview] = useState<string | null>(currentLogo);
  const [categoryIconName, setCategoryIconName] = useState(entry?.icono || '');
  const [removeCategoryIcon, setRemoveCategoryIcon] = useState(false);
  const categoryIconInputRef = useRef<HTMLInputElement>(null);
  const galleryValue = entry?.galeria;
  const currentGallery = (Array.isArray(galleryValue) ? galleryValue : galleryValue && 'data' in galleryValue ? galleryValue.data || [] : []).map((media) => unwrap<CatalogMedia>(media)).filter((media): media is CatalogMedia => Boolean(media));
  const currentBrand = entry?.marca as Option | null;
  const [coverPreview, setCoverPreview] = useState<string | null>(currentCover);
  const [keptGalleryIds, setKeptGalleryIds] = useState<number[]>(currentGallery.map((image) => image.id).filter((id): id is number => typeof id === 'number'));
  const [newGalleryPreviews, setNewGalleryPreviews] = useState<string[]>([]);
  const [featureRows, setFeatureRows] = useState<{ nombre: string; valor: string }[]>(initialFeatures.length ? initialFeatures : [{ nombre: '', valor: '' }]);
  const [previewName, setPreviewName] = useState(entry?.nombre || '');
  const [descriptionText, setDescriptionText] = useState(description);
  const [previewBrand, setPreviewBrand] = useState(currentBrand?.nombre || '');
  const [previewPrice, setPreviewPrice] = useState(String(entry?.precio ?? ''));
  const [availability, setAvailability] = useState(entry?.disponibilidad || 'Disponible');
  const [active, setActive] = useState(entry?.activo ?? true);
  const [showPrice, setShowPrice] = useState(entry?.mostrarPrecio ?? true);
  const [featured, setFeatured] = useState(entry?.destacado ?? false);
  useEffect(() => {
    if (!saveState) return;
    if (saveState.ok) {
      void Swal.fire({
        icon: 'success', title: 'Producto guardado correctamente', confirmButtonText: 'Entendido',
        buttonsStyling: false, customClass: { popup: 'panel-swal-popup', title: 'panel-swal-title', confirmButton: 'panel-swal-confirm' },
      }).then(() => router.push(`/panel/productos?status=${status}`));
    } else {
      void Swal.fire({
        icon: 'error', title: 'No se pudo guardar', text: saveState.message || 'Ocurrió un error inesperado al guardar.', confirmButtonText: 'Entendido',
        buttonsStyling: false, customClass: { popup: 'panel-swal-popup panel-swal-error', title: 'panel-swal-title', htmlContainer: 'panel-swal-content', confirmButton: 'panel-swal-confirm' },
      });
    }
  }, [saveState, router, status]);
  const onCoverSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file) setCoverPreview(URL.createObjectURL(file));
  };
  const onGallerySelected = (event: ChangeEvent<HTMLInputElement>) => {
    setNewGalleryPreviews(Array.from(event.currentTarget.files || []).map((file) => URL.createObjectURL(file)));
  };
  const onCategoryIconSelected = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (!/\.(png|svg)$/i.test(file.name) || !['image/png', 'image/svg+xml'].includes(file.type)) {
      event.currentTarget.value = '';
      void Swal.fire({ icon: 'error', title: 'Formato no compatible', text: 'Seleccioná un archivo PNG o SVG.' });
      return;
    }
    setRemoveCategoryIcon(false);
    setCategoryIconPreview(URL.createObjectURL(file));
  };
  const onCategoryIconRemoved = () => {
    setCategoryIconPreview(null);
    setRemoveCategoryIcon(true);
    if (categoryIconInputRef.current) categoryIconInputRef.current.value = '';
  };
  const updateFeature = (index: number, field: 'nombre' | 'valor', value: string) => {
    setFeatureRows((rows) => rows.map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row));
  };
  if (kind === 'productos') {
    return <div className="panel-catalog-page panel-product-editor-page">
      <PanelFeedback show={Boolean(errorMessage)} message={errorMessage} variant="error"/>
      <Link className="panel-catalog-back" href={`/panel/${kind}`}>← Volver a productos</Link>
      <div className="panel-page-heading panel-catalog-heading product-editor-heading">
        <div><span>CATÁLOGO</span><h1>{entry ? 'Editar producto' : 'Nuevo producto'}</h1><p>{entry ? 'Actualizá la información y presentación de este producto.' : 'Creá un nuevo producto para tu catálogo.'}</p></div>
        <div><Link className="panel-catalog-secondary" href={`/panel/${kind}`}>Cancelar</Link><button className="panel-catalog-primary" type="submit" form="catalog-product-form" disabled={isSaving}>{isSaving ? 'Guardando…' : 'Guardar producto'}</button></div>
      </div>
      <form action={productAction} className="product-editor-form" id="catalog-product-form">
        <input type="hidden" name="kind" value={kind}/><input type="hidden" name="status" value={status}/>{entry?.documentId && <input type="hidden" name="documentId" value={entry.documentId}/>}
        <div className="product-editor-main">
          <section className="panel-product-card product-info-card">
            <h2>Información del producto</h2>
            <label>Nombre del producto * (máx. 160)<input required minLength={2} maxLength={160} name="nombre" value={previewName} onChange={(event) => setPreviewName(event.currentTarget.value)} placeholder="Nombre del producto"/><small className="product-char-count">{previewName.length}/160</small></label>
            <div className="panel-catalog-two">
              <label>Código interno *<input required minLength={2} name="codigoInterno" defaultValue={entry?.codigoInterno || ''} placeholder="Ej. REF-SAM-14P"/></label>
              <SearchableSelect name="categoria" label="Categoría *" placeholder="Escribí para buscar…" options={categories} defaultValue={(entry?.categoria as Option | null)?.documentId || ''} required/>
            </div>
            <div className="panel-catalog-two">
              <SearchableSelect name="marca" label="Marca *" placeholder="Escribí para buscar…" options={brands} defaultValue={currentBrand?.documentId || ''} required onSelect={(option) => setPreviewBrand(option?.nombre || '')}/>
              <label>Precio<input type="number" name="precio" min="0" step="0.01" value={previewPrice} onChange={(event) => setPreviewPrice(event.currentTarget.value)} placeholder="0.00"/></label>
            </div>
            <label>Descripción (máx. 2,000)<textarea name="descripcion" rows={4} maxLength={2000} value={descriptionText} onChange={(event) => setDescriptionText(event.currentTarget.value)} placeholder="Describí las características principales del producto…"/><small className="product-char-count">{descriptionText.length}/2,000</small></label>
          </section>

          <section className="panel-product-card product-images-card">
            <div className="panel-product-card-heading"><div><h2>Imágenes</h2><p>Agregá las fotos del producto.</p></div></div>
            <div className="product-image-picker-row">
              <div className="product-cover-preview">{coverPreview ? <Image src={coverPreview} alt="Vista previa de imagen principal" width={240} height={190} unoptimized/> : <div className="product-image-empty"><PanelIcon name="banner"/><span>Imagen principal</span></div>}</div>
              <label className="product-file-button"><PanelIcon name="banner"/><span>{currentCover ? 'Cambiar imagen principal' : 'Elegir imagen principal'}</span><input type="file" name="imagenPrincipal" accept="image/*" onChange={onCoverSelected}/></label>
            </div>
            <small className="product-image-help">Al elegir una nueva imagen principal, reemplazará a la actual cuando guardes.</small>
            <div className="product-gallery-heading"><b>Galería de imágenes</b><span>Elegí qué fotos conservar (hasta 4).</span></div>
            <div className="product-gallery-grid">
              {currentGallery.map((image) => { const src = imageUrl(image); const kept = keptGalleryIds.includes(image.id || -1); return <div className={`product-gallery-thumb ${kept ? '' : 'is-removed'}`} key={image.id}>{src && <Image src={src} alt={image.alternativeText || 'Imagen de galería'} width={90} height={80} unoptimized/>}<span>{kept ? 'Se conserva' : 'Se quitará'}</span>{kept && <input type="hidden" name="galeriaActual" value={image.id}/>}<button className="product-gallery-toggle" type="button" onClick={() => setKeptGalleryIds((ids) => kept ? ids.filter((id) => id !== image.id) : [...ids, image.id!])}>{kept ? 'Quitar' : 'Restaurar'}</button></div>; })}
              {newGalleryPreviews.map((src, index) => <span className="product-gallery-thumb is-new" key={`${src}-${index}`}><Image src={src} alt={`Nueva imagen ${index + 1}`} width={90} height={80} unoptimized/><span>Nueva</span></span>)}
              <label className="product-gallery-add"><span>＋</span><small>Agregar fotos</small><input type="file" name="galeria" accept="image/*" multiple onChange={onGallerySelected}/></label>
            </div>
            <small className="panel-catalog-muted">JPG, PNG o WebP; máximo 10 MB por archivo.</small>
          </section>

          <section className="panel-product-card product-features-card">
            <h2>Características</h2><p>Agregá las principales ventajas del producto.</p>
            <div className="product-feature-list">{featureRows.map((value, index) => <div className="product-feature-row" key={index}>
              <span className="product-feature-grip" aria-hidden="true">⠿</span><div className="product-feature-fields">
                <label>Característica (máx. 80)<input aria-label={`Nombre de la característica ${index + 1}`} name="caracteristicaNombre" maxLength={80} value={value.nombre} onChange={(event) => updateFeature(index, 'nombre', event.currentTarget.value)} placeholder="Ej. Modelo" required={Boolean(value.nombre.trim() || value.valor.trim())}/><small>{value.nombre.length}/80</small></label>
                <label>Valor (máx. 160)<input aria-label={`Valor de la característica ${index + 1}`} name="caracteristicaValor" maxLength={160} value={value.valor} onChange={(event) => updateFeature(index, 'valor', event.currentTarget.value)} placeholder="Ej. U8000F" required={Boolean(value.nombre.trim() || value.valor.trim())}/><small>{value.valor.length}/160</small></label>
              </div><button type="button" aria-label={`Eliminar característica ${index + 1}`} onClick={() => setFeatureRows((rows) => rows.filter((_, rowIndex) => rowIndex !== index))}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 14h11l1-14M9 7V4h6v3"/></svg></button>
            </div>)}</div>
            <button className="product-add-feature" type="button" onClick={() => setFeatureRows((rows) => [...rows, { nombre: '', valor: '' }])}>＋ Agregar característica</button>
          </section>

          <section className="panel-product-card product-visibility-card">
            <h2>Disponibilidad y visibilidad</h2><p>Definí si el producto está disponible y dónde se mostrará.</p>
            <div className="product-availability-options">
              <label className={availability === 'Disponible' ? 'is-selected' : ''}><input type="radio" name="disponibilidad" value="Disponible" checked={availability === 'Disponible'} onChange={() => setAvailability('Disponible')}/><span><b>Disponible</b><small>Listo para la venta</small></span></label>
              <label className={availability === 'Consultar en tienda' ? 'is-selected' : ''}><input type="radio" name="disponibilidad" value="Consultar en tienda" checked={availability === 'Consultar en tienda'} onChange={() => setAvailability('Consultar en tienda')}/><span><b>Consultar en tienda</b><small>Disponible en sucursales</small></span></label>
            </div>
            <div className="product-switch-list">
              <label className="product-switch"><input type="checkbox" name="activo" checked={active} onChange={(event) => setActive(event.currentTarget.checked)}/><i/><span><b>Producto activo</b><small>Se mostrará en el catálogo.</small></span></label>
              <label className="product-switch"><input type="checkbox" name="mostrarPrecio" checked={showPrice} onChange={(event) => setShowPrice(event.currentTarget.checked)}/><i/><span><b>Mostrar precio al público</b><small>El precio aparece en el catálogo.</small></span></label>
              <label className="product-switch"><input type="hidden" name="destacado" value={featured ? 'true' : 'false'}/><input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.currentTarget.checked)}/><i/><span><b>Mostrar en página de inicio</b><small>Destacar este producto en la portada.</small></span></label>
            </div>
          </section>
        </div>

        <aside className="panel-product-preview-card"><h2>Vista previa rápida</h2><p>Así se verá tu producto en la tienda.</p>
          <div className="panel-product-preview-item">
            <div className="panel-product-preview-image">{coverPreview ? <Image src={coverPreview} alt="" width={300} height={220} unoptimized/> : <div><PanelIcon name="product"/><span>Imagen del producto</span></div>}</div>
            <strong>{previewName || 'Nombre del producto'}</strong><span className="panel-product-preview-brand">{previewBrand || 'Marca'}</span>
            {showPrice && <b className="panel-product-preview-price">{previewPrice ? `$ ${Number(previewPrice).toFixed(2)}` : 'Precio'}</b>}
            <span className={`panel-product-preview-availability ${availability === 'Disponible' ? 'is-available' : ''}`}>{availability === 'Disponible' ? 'Disponible' : 'Consultar en tienda'}</span>
          </div>
          <div className="product-preview-note"><PanelIcon name="info"/><span>{featured ? 'Este producto se mostrará también en la página de inicio.' : 'La vista previa se actualizará mientras completás los datos.'}</span></div>
        </aside>
      </form>
    </div>;
  }

  if (kind === 'categorias') {
    return <div className="panel-catalog-page panel-category-editor-page">
      <Link className="panel-catalog-back" href="/panel/categorias">← Volver a categorías</Link>
      <div className="panel-page-heading panel-category-editor-heading">
        <div><span>CATÁLOGO</span><h1>{entry ? 'Editar categoría' : 'Nueva categoría'}</h1><p>Completá la información de la categoría.</p></div>
        <div><Link className="panel-catalog-secondary" href="/panel/categorias">Cancelar</Link><button className="panel-catalog-primary" type="submit" form="category-editor-form">Guardar categoría</button></div>
      </div>
      <form action={saveCatalogAction} className="panel-category-editor-form" id="category-editor-form">
        <input type="hidden" name="kind" value="categorias"/>
        <input type="hidden" name="status" value={status}/>
        {publishAfterSave && <input type="hidden" name="publishAfterSave" value="true"/>}
        {removeCategoryIcon && <input type="hidden" name="quitarIconoImagen" value="true"/>}
        {entry?.documentId && <input type="hidden" name="documentId" value={entry.documentId}/>}
        <section className="panel-category-editor-card panel-category-info-card">
          <label>Nombre de la categoría *<input required minLength={2} maxLength={160} name="nombre" defaultValue={entry?.nombre || ''} placeholder="Ej. Muebles"/></label>
          <label>Descripción<textarea name="descripcion" rows={7} maxLength={2000} defaultValue={description} placeholder="Ej. Sala, comedor, recámaras y más."/></label>
        </section>
        <section className="panel-category-editor-card panel-category-icon-card">
          <h2>Ícono de la categoría</h2>
          <div className="panel-category-icon-upload">
            <div className="panel-category-icon-preview">{categoryIconPreview ? <Image src={categoryIconPreview} alt="Vista previa del ícono" width={150} height={150} unoptimized/> : <CategoryIcon name={categoryIconName || 'air-vent'} className="panel-category-preview-glyph"/>}</div>
            <div className="panel-category-upload-actions"><label className="panel-catalog-primary panel-category-upload-button"><PanelIcon name="banner"/><span>{categoryIconPreview ? 'Cambiar ícono' : 'Seleccionar ícono'}<input ref={categoryIconInputRef} type="file" name="iconoImagen" accept="image/png,image/svg+xml,.png,.svg" onChange={onCategoryIconSelected}/></span></label>{categoryIconPreview && <button className="panel-catalog-secondary" type="button" onClick={onCategoryIconRemoved}>Quitar ícono</button>}<p>Formatos: PNG o SVG<br/>Tamaño sugerido: 512 × 512 px</p></div>
          </div>
          <label className="panel-category-icon-select">Ícono del catálogo<select required={!categoryIconPreview} name="icono" value={categoryIconName} onChange={(event) => setCategoryIconName(event.currentTarget.value)}><option value="">Seleccioná un ícono</option><option value="air-vent">Aire acondicionado</option><option value="archive">Armario</option><option value="cooking-pot">Artículos de cocina</option><option value="robot-vacuum">Aspiradora</option><option value="bike">Bicicleta</option><option value="speaker">Bocina</option><option value="coffee">Cafetera</option><option value="vault">Caja fuerte</option><option value="thermometer-snowflake">Cámara refrigerante</option><option value="bed-double">Cama</option><option value="utensils">Utensilios</option><option value="flame">Cocina</option><option value="fork-knife">Comedor</option><option value="snowflake">Congelador</option><option value="boom-box">Equipo de sonido</option><option value="egg-fried">Freidora</option><option value="washing-machine">Lavadora</option><option value="table-2">Mesa</option><option value="microwave">Microondas</option><option value="tv">Televisor</option><option value="beef">Parrilla</option><option value="shirt">Plancha</option><option value="refrigerator">Refrigeradora</option><option value="sofa">Sala</option><option value="wind">Secadora</option><option value="fan">Ventilador</option></select></label>
          <div className="panel-category-active-setting"><h3>Estado</h3><label className="product-switch"><input type="checkbox" name="activo" defaultChecked={entry?.activo ?? true}/><i/><span><b>Categoría activa</b><small>Las categorías activas se mostrarán en el catálogo de la tienda.</small></span></label></div>
        </section>
      </form>
    </div>;
  }

  if (kind === 'marcas') {
    return <div className="panel-catalog-page panel-category-editor-page panel-brand-editor-page">
      <Link className="panel-catalog-back" href="/panel/marcas">← Volver a marcas</Link>
      <div className="panel-page-heading panel-category-editor-heading">
        <div><span>CATÁLOGO</span><h1>{entry ? 'Editar marca' : 'Nueva marca'}</h1><p>Completá la información de la marca.</p></div>
        <div><Link className="panel-catalog-secondary" href="/panel/marcas">Cancelar</Link><button className="panel-catalog-primary" type="submit" form="brand-editor-form">Guardar marca</button></div>
      </div>
      <form action={saveCatalogAction} className="panel-category-editor-form panel-brand-editor-form" id="brand-editor-form">
        <input type="hidden" name="kind" value="marcas"/>{entry?.documentId && <input type="hidden" name="documentId" value={entry.documentId}/>}
        <section className="panel-category-editor-card panel-category-info-card">
          <label>Nombre de la marca *<input required minLength={2} maxLength={160} name="nombre" defaultValue={entry?.nombre || ''} placeholder="Ej. Samsung"/></label>
          <label>Descripción<textarea name="descripcion" rows={7} maxLength={2000} defaultValue={description} placeholder="Ej. Electrodomésticos, televisores y tecnología."/></label>
          <div className="panel-category-active-setting"><h3>Estado</h3><label className="product-switch"><input type="checkbox" name="activo" defaultChecked={entry?.activo ?? true}/><i/><span><b>Marca activa</b><small>Las marcas activas estarán disponibles al registrar productos.</small></span></label></div>
        </section>
      </form>
    </div>;
  }

  return <div className="panel-catalog-page">
    <Link className="panel-catalog-back" href={`/panel/${kind}`}>← Volver a {kind}</Link>
    <div className="panel-page-heading"><span>CATÁLOGO</span><h1>{entry ? 'Editar' : 'Nueva'} {singular}</h1><p>Completá los datos del registro. El contenido nuevo se guardará como borrador.</p></div>
    <form action={saveCatalogAction} className="panel-catalog-form">
      <input type="hidden" name="kind" value={kind}/>{entry?.documentId && <input type="hidden" name="documentId" value={entry.documentId}/>}
      <section className="panel-catalog-card"><h2>Información de la marca</h2>
        <label>Nombre *<input required minLength={2} name="nombre" defaultValue={entry?.nombre || ''}/></label>
        <label>Descripción<textarea name="descripcion" rows={4} defaultValue={description}/></label>
      </section>
      <section className="panel-catalog-card"><h2>Logo de la marca</h2>{currentLogo && <Image className="panel-catalog-logo-preview" src={currentLogo} alt="Imagen actual" width={360} height={200} unoptimized/>}<label>Seleccionar imagen<input type="file" name="logo" accept="image/*"/></label><small className="panel-catalog-muted">JPG, PNG o WebP; máximo 10 MB.</small></section>
      <section className="panel-catalog-card"><h2>Estado y publicación</h2><label className="panel-catalog-check"><input type="checkbox" name="activo" defaultChecked={entry?.activo ?? true}/> Registro activo y visible en el catálogo</label>
        <div className="panel-catalog-form-actions"><Link className="panel-catalog-secondary" href={`/panel/${kind}`}>Cancelar</Link><button className="panel-catalog-primary" type="submit">Guardar {singular}</button></div>
      </section>
    </form>
  </div>;
}
