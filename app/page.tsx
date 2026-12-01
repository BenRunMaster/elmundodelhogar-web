import { Suspense } from 'react';
import Link from 'next/link';
import { imageUrl, loadHome, unwrap, whatsappUrl, type Branch, type Category, type Product } from '@/lib/strapi';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';

export const metadata = {
  title: 'El Mundo del Hogar | Todo para tu hogar en un solo lugar',
  description: 'Electrodomésticos, muebles y artículos para tu hogar. Explora el catálogo y consulta por WhatsApp.',
};

const categoriesFallback = ['Electrodomésticos', 'Muebles', 'Tecnología', 'Hogar', 'Cocina', 'Dormitorio'];
const brandsFallback = ['Samsung', 'Whirlpool', 'Mabe', 'LG', 'Oster', 'Sankey'];
const productsFallback = [
  { name: 'Refrigeradora de dos puertas', category: 'Electrodomésticos' },
  { name: 'Sofá de tres plazas', category: 'Muebles' },
  { name: 'Televisor de 50 pulgadas', category: 'Tecnología' },
  { name: 'Licuadora de mesa', category: 'Cocina' },
];

function Arrow() { return <span aria-hidden="true">→</span>; }
function WhatsappIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>; }
function ImageTile({ src, label, className = '' }: { src: string | null; label: string; className?: string }) {
  return <div className={`image-tile ${className}`} style={src ? { backgroundImage: `url("${src}")` } : undefined} role="img" aria-label={label}>{!src && <span>{label}</span>}</div>;
}
function SectionIntro({ number, title, text, href, link }: { number: string; title: string; text: string; href?: string; link?: string }) {
  return <div className="section-intro"><div className="section-kicker"><span>{number}</span><i /></div><div className="section-title-row"><div><h2>{title}</h2><p>{text}</p></div>{href && link && <Link className="text-link section-more" href={href}>{link} <Arrow /></Link>}</div></div>;
}
function ProductCard({ product, fallback }: { product?: Product; fallback?: { name: string; category: string } }) {
  const category = unwrap<Category>(product?.categoria)?.nombre || fallback?.category || 'Producto';
  const image = imageUrl(unwrap(product?.imagenPrincipal));
  const href = product?.documentId ? `/productos/${product.documentId}` : '#productos';
  return <article className="product-card"><Link href={href} aria-label={`Ver ${product?.nombre || fallback?.name}`}><ImageTile src={image} label="Imagen del producto" className="product-image"/></Link><div className="product-copy"><small>{category}</small><h3>{product?.nombre || fallback?.name}</h3><Link className="outline-button" href={href}>Ver producto <Arrow /></Link></div></article>;
}
function BranchCard({ branch }: { branch?: Branch }) {
  const mapHref = branch?.latitud && branch?.longitud ? `https://www.google.com/maps?q=${branch.latitud},${branch.longitud}` : null;
  return <article className="branch-card"><div className="branch-card-image"><span>âŒ–</span></div><div className="branch-card-content"><small>SUCURSAL</small><h3>{branch?.nombre || 'Información por confirmar'}</h3><p>{branch?.ciudad || 'Ubicación por confirmar'}</p><p className="branch-address">âŒ– {branch?.direccion || 'Dirección por confirmar'}</p><p className="branch-hours">â—· {branch?.diasAtencion || 'Horario por confirmar'}</p><a className="text-link" href={mapHref || '#sucursales'}>{mapHref ? 'Cómo llegar' : 'Ver sucursal'} <Arrow /></a></div></article>;
}
async function HomeContent() {
  const { home, business } = await loadHome();
  const categories: Category[] = home.categorias.length ? home.categorias.slice(0, 6) : categoriesFallback.map((nombre) => ({ nombre }));
  const wa = whatsappUrl(business?.whatsapp || business?.telefono);
  return <>
    <PublicHeader business={business}/>
    <main id="inicio">
      <section className="hero"><div className="hero-inner"><div className="hero-copy"><div className="section-kicker hero-kicker"><span>01</span><i/></div><h1>{business?.textoPrincipal || <>Todo para tu hogar<br/><em>en un solo lugar</em></>}</h1><p>{business?.textoSecundario || 'Explora electrodomésticos, muebles y mucho más para tu hogar. Encuentra lo que necesitas y consulta por WhatsApp los detalles de cada producto.'}</p><div className="hero-actions"><Link className="white-button" href="/productos">Ver productos <Arrow/></Link><a className="whatsapp-button" href={wa || '#contacto'} target={wa ? '_blank' : undefined} rel={wa ? 'noreferrer' : undefined}><WhatsappIcon/> Consultar por WhatsApp</a></div><div className="hero-store-pill"><span>▪</span><b>{home.sucursales.length ? `${home.sucursales.length} sucursales` : 'Encuentra tu tienda'}<small>en la zona oriental</small></b></div><div className="hero-dots" aria-hidden="true"><i/><i/><i/></div></div></div></section>
      <section id="categorias" className="home-section categories-section"><div className="container"><SectionIntro number="02" title="Categorías destacadas" text="Encuentra lo que buscas para cada espacio de tu hogar." href="/productos" link="Ver todas las categorías"/><div className="category-grid">{categories.map((category, index) => { const src = imageUrl(unwrap(category.iconoImagen)); const categoryHref = category.documentId ? `/productos?categoria=${encodeURIComponent(category.documentId)}` : "/productos"; return <Link className="category-card" href={categoryHref} key={category.documentId || `${category.nombre}-${index}`}><ImageTile src={src} label={category.nombre || 'Categoría'} className={`category-image category-tone-${index % 6}`}/><strong>{category.nombre}</strong></Link>; })}</div></div></section>
      <section id="productos" className="home-section products-section"><div className="container"><SectionIntro number="03" title="Productos destacados" text="Lo más buscado en nuestras tiendas esta temporada." href="#productos" link="Ver catálogo completo"/><div className="product-grid">{home.productos.length ? home.productos.slice(0, 4).map((product, i) => <ProductCard key={product.documentId || i} product={product}/>) : productsFallback.map((product) => <ProductCard key={product.name} fallback={product}/>)}</div><div className="product-whatsapp"><WhatsappIcon/><span>¿Te interesa un producto? Consulta sus características y disponibilidad por WhatsApp al <b>{business?.whatsapp || business?.telefono || 'número por confirmar'}</b></span></div></div></section>
      <section id="marcas" className="home-section brands-section"><div className="container"><SectionIntro number="04" title="Marcas" text="Explora el catálogo por marca."/><div className="brand-grid">{home.marcas.length ? home.marcas.slice(0, 6).map((brand, i) => { const logo = imageUrl(unwrap(brand.logo)); const brandHref = brand.documentId ? `/productos?marca=${encodeURIComponent(brand.documentId)}` : "/productos"; return <Link href={brandHref} className="brand-tile" key={brand.documentId || i}>{logo ? <ImageTile src={logo} label={brand.nombre || 'Marca'} className="brand-logo"/> : brand.nombre}</Link>; }) : brandsFallback.map((brand) => <Link href="/productos" className="brand-tile" key={brand}>{brand}</Link>)}</div></div></section>
      <section id="sucursales" className="home-section branches-section"><div className="container"><SectionIntro number="05" title="Sucursales" text={`Visítanos en cualquiera de nuestras tiendas.`} href="#sucursales" link={`Ver sucursales`}/><div className="branch-grid">{home.sucursales.slice(0, 3).map((branch, i) => <BranchCard key={branch.documentId || i} branch={branch}/>)}{!home.sucursales.length && <p className="empty-branches">Estamos preparando la información de nuestras sucursales.</p>}</div></div></section>
    </main>
    <PublicFooter business={business}/>
  </>;
}
function Loading() { return <main className="loading-shell"><div/><div/><div/></main>; }
export default function Home() { return <Suspense fallback={<Loading/>}><HomeContent/></Suspense>; }
