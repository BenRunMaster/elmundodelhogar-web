import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { SearchableSelect } from '@/components/searchable-select';
import { imageUrl, loadCatalog, loadContactContent, unwrap, type Category, type Product } from '@/lib/strapi';

export const metadata: Metadata = {
  title: 'Catálogo de productos | El Mundo del Hogar',
  description: 'Explora productos para tu hogar. Filtra por categoría o marca y consulta disponibilidad.',
};

type SearchParams = Promise<{ q?: string | string[]; categoria?: string | string[]; marca?: string | string[]; sort?: string | string[]; page?: string | string[] }>;
const sorts = ['nombre:asc', 'nombre:desc', 'precio:asc', 'precio:desc'];
function valueOf(value?: string | string[]) { return Array.isArray(value) ? value[0] || '' : value || ''; }
function queryLink(params: { q: string; categoria: string; marca: string; sort: string }, page: number) {
  const query = new URLSearchParams();
  if (params.q) query.set('q', params.q);
  if (params.categoria) query.set('categoria', params.categoria);
  if (params.marca) query.set('marca', params.marca);
  if (params.sort !== 'nombre:asc') query.set('sort', params.sort);
  query.set('page', String(page));
  return `/productos?${query.toString()}`;
}

function ProductTile({ product }: { product: Product }) {
  const category = unwrap<Category>(product.categoria);
  const image = imageUrl(unwrap(product.imagenPrincipal));
  const href = product.documentId ? `/productos/${encodeURIComponent(product.documentId)}` : '/productos';
  const showPrice = product.mostrarPrecio !== false && product.precio !== undefined && product.precio !== null;
  const price = showPrice ? new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' }).format(Number(product.precio)) : null;
  return <article className="catalog-product-card">
    <Link href={href} className="catalog-product-image" aria-label={`Ver ${product.nombre || 'producto'}`}>
      {image ? <Image src={image} alt={product.nombre || 'Imagen del producto'} fill sizes="(max-width: 700px) 50vw, (max-width: 1000px) 33vw, 25vw" unoptimized/> : <span>Imagen del producto</span>}
      {product.destacado && <b className="catalog-featured-label">Destacado</b>}
    </Link>
    <div className="catalog-product-copy"><small>{category?.nombre || 'Hogar'}{unwrap(product.marca)?.nombre ? ` · ${unwrap(product.marca)?.nombre}` : ''}</small><h2><Link href={href}>{product.nombre || 'Producto'}</Link></h2><div className="catalog-card-footer">{price && <strong>{price}</strong>}<Link className="outline-button" href={href}>Ver producto <span aria-hidden="true">→</span></Link></div></div>
  </article>;
}

async function CatalogContent({ searchParams }: { searchParams: SearchParams }) {
  const raw = await searchParams;
  const params = {
    q: valueOf(raw.q).slice(0, 120),
    categoria: valueOf(raw.categoria),
    marca: valueOf(raw.marca),
    sort: sorts.includes(valueOf(raw.sort)) ? valueOf(raw.sort) : 'nombre:asc',
    page: Math.max(1, Math.min(10000, Number.parseInt(valueOf(raw.page) || '1', 10) || 1)),
  };
  const [{ productos, categorias, marcas, pagination }, { business }] = await Promise.all([loadCatalog(params), loadContactContent()]);
  const currentCategory = categorias.find((category) => category.documentId === params.categoria)?.nombre;
  const currentBrand = marcas.find((brand) => brand.documentId === params.marca)?.nombre;
  const filterSummary = [params.q && `“${params.q}”`, currentCategory, currentBrand].filter(Boolean).join(' · ');

  return <>
    <PublicHeader business={business} active="productos"/>
    <main className="catalog-page">
      <section className="catalog-heading"><div className="catalog-container"><div className="catalog-kicker"><span>CATÁLOGO</span><i/></div><h1>Productos para tu hogar</h1><p>Encuentra lo que buscas y consulta los detalles de cada producto.</p></div></section>
      <div className="catalog-container catalog-layout">
        <aside className="catalog-filters"><div className="catalog-filter-heading"><h2>Filtrar productos</h2>{filterSummary && <Link href="/productos">Limpiar</Link>}</div>
          <form action="/productos" method="get" className="catalog-filter-form">
            <label>Buscar por nombre o código<input type="search" name="q" defaultValue={params.q} placeholder="Ej. refrigeradora o A-GR..." maxLength={120}/></label>
            <SearchableSelect name="categoria" label="Categoría" placeholder="Escribe para buscar…" options={categorias} defaultValue={params.categoria}/>
            <SearchableSelect name="marca" label="Marca" placeholder="Escribe para buscar…" options={marcas} defaultValue={params.marca}/>
            <label>Ordenar por<select name="sort" defaultValue={params.sort}><option value="nombre:asc">Nombre: A a Z</option><option value="nombre:desc">Nombre: Z a A</option><option value="precio:asc">Precio: menor a mayor</option><option value="precio:desc">Precio: mayor a menor</option></select></label>
            <button type="submit" className="catalog-apply-button">Aplicar filtros</button>
          </form>
          {filterSummary && <p className="catalog-active-filters"><b>Filtros activos</b><span>{filterSummary}</span></p>}
        </aside>

        <section className="catalog-results" aria-label="Resultados del catálogo">
          <div className="catalog-results-heading"><div><h2>{filterSummary ? 'Resultados' : 'Todos los productos'}</h2><p>{pagination.total} {pagination.total === 1 ? 'producto' : 'productos'} encontrados</p></div><span>Página {pagination.page} de {Math.max(1, pagination.pageCount)}</span></div>
          {productos.length ? <div className="catalog-product-grid">{productos.map((product, index) => <ProductTile key={product.documentId || index} product={product}/>)}</div> : <div className="catalog-empty"><span aria-hidden="true">⌕</span><h2>No encontramos productos</h2><p>{filterSummary ? 'Prueba cambiar la búsqueda o quitar alguno de los filtros.' : 'El catálogo todavía no tiene productos publicados.'}</p>{filterSummary && <Link href="/productos" className="catalog-empty-link">Ver todos los productos</Link>}</div>}
          {pagination.pageCount > 1 && <nav className="catalog-pagination" aria-label="Paginación del catálogo">{pagination.page > 1 ? <Link href={queryLink(params, pagination.page - 1)} rel="prev">← Anterior</Link> : <span aria-disabled="true">← Anterior</span>}<span>{pagination.page} / {pagination.pageCount}</span>{pagination.page < pagination.pageCount ? <Link href={queryLink(params, pagination.page + 1)} rel="next">Siguiente →</Link> : <span aria-disabled="true">Siguiente →</span>}</nav>}
        </section>
      </div>
    </main>
    <PublicFooter business={business}/>
  </>;
}

function Loading() { return <main className="catalog-loading"><div/><div/></main>; }
export default function ProductCatalogPage({ searchParams }: { searchParams: SearchParams }) { return <Suspense fallback={<Loading/>}><CatalogContent searchParams={searchParams}/></Suspense>; }
