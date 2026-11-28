import { Suspense } from 'react';
import { imageUrl, loadHome, unwrap, whatsappUrl, type Branch, type Category, type Product } from '@/lib/strapi';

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
  return <div className="section-intro"><div className="section-kicker"><span>{number}</span><i /></div><div className="section-title-row"><div><h2>{title}</h2><p>{text}</p></div>{href && link && <a className="text-link section-more" href={href}>{link} <Arrow /></a>}</div></div>;
}
function Header({ business }: { business: Awaited<ReturnType<typeof loadHome>>['business'] }) {
  const contact = business?.whatsapp || business?.telefono;
  const wa = whatsappUrl(contact);
  return <header className="site-header">
    <div className="header-main"><div className="header-inner">
      <a className="brand-lockup" href="#inicio" aria-label={business?.nombre || 'El Mundo del Hogar'}><span className="brand-mark">⌂</span><span className="brand-name">{business?.nombre || 'EL MUNDO DEL HOGAR'}<small>EL QUE MÁS BARATO VENDE</small></span></a>
      <div className="search-wrap"><span className="search-icon">⌕</span><input aria-label="Buscar productos, categorías o marcas" placeholder="Buscar productos, categorías o marcas"/><button aria-label="Buscar">Buscar</button></div>
      <details className="mobile-menu"><summary aria-label="Abrir menú">☰</summary><nav><a href="#categorias">Categorías</a><a href="#marcas">Marcas</a><a href="#sucursales">Sucursales</a><a href="#contacto">Contáctanos</a></nav></details>
    </div></div>
    <div className="nav-row"><nav className="nav-inner" aria-label="Navegación principal"><a href="#categorias">Categorías <span>⌄</span></a><a href="#marcas">Marcas</a><a href="#sucursales">Sucursales</a><a href="#contacto">Contáctanos</a><span className="nav-spacer"/>{wa && <a className="nav-contact" href={wa} target="_blank" rel="noreferrer"><WhatsappIcon/> Atención por WhatsApp <b>{contact}</b></a>}</nav></div>
  </header>;
}
function ProductCard({ product, fallback }: { product?: Product; fallback?: { name: string; category: string } }) {
  const category = unwrap<Category>(product?.categoria)?.nombre || fallback?.category || 'Producto';
  const image = imageUrl(unwrap(product?.imagenPrincipal));
  const href = product?.documentId ? `/productos/${product.documentId}` : '#productos';
  return <article className="product-card"><a href={href} aria-label={`Ver ${product?.nombre || fallback?.name}`}><ImageTile src={image} label="Imagen del producto" className="product-image"/></a><div className="product-copy"><small>{category}</small><h3>{product?.nombre || fallback?.name}</h3><a className="outline-button" href={href}>Ver producto <Arrow /></a></div></article>;
}
function BranchCard({ branch }: { branch?: Branch }) {
  const mapHref = branch?.latitud && branch?.longitud ? `https://www.google.com/maps?q=${branch.latitud},${branch.longitud}` : null;
  return <article className="branch-card"><div className="branch-card-image"><span>⌖</span></div><div className="branch-card-content"><small>SUCURSAL</small><h3>{branch?.nombre || 'Información por confirmar'}</h3><p>{branch?.ciudad || 'Ubicación por confirmar'}</p><p className="branch-address">⌖ {branch?.direccion || 'Dirección por confirmar'}</p><p className="branch-hours">◷ {branch?.diasAtencion || 'Horario por confirmar'}</p><a className="text-link" href={mapHref || '#sucursales'}>{mapHref ? 'Cómo llegar' : 'Ver sucursal'} <Arrow /></a></div></article>;
}
function Footer({ business }: { business: Awaited<ReturnType<typeof loadHome>>['business'] }) {
  const networks = (business?.redesSociales || []).filter((item) => item.activo && item.url);
  const wa = whatsappUrl(business?.whatsapp || business?.telefono);
  return <footer id="contacto" className="site-footer"><div className="footer-inner">
    <div className="footer-brand"><a className="brand-lockup" href="#inicio"><span className="brand-mark">⌂</span><span className="brand-name">{business?.nombre || 'EL MUNDO DEL HOGAR'}<small>EL QUE MÁS BARATO VENDE</small></span></a><p>{business?.descripcion || 'Electrodomésticos, muebles y artículos para tu hogar, en un solo lugar.'}</p><span className="footer-location"></span></div>
    <div><h3>Enlaces rápidos</h3><a href="#categorias">Categorías</a><a href="#marcas">Marcas</a><a href="#sucursales">Sucursales</a><a href="#contacto">Contáctanos</a></div>
    <div><h3>Contáctanos</h3>{wa ? <a href={wa} target="_blank" rel="noreferrer">◉ WhatsApp {business?.whatsapp || business?.telefono}</a> : <span>WhatsApp: por confirmar</span>}<a href={business?.correoContacto ? `mailto:${business.correoContacto}` : '#contacto'}>✉ {business?.correoContacto || 'Correo por confirmar'}</a><span>⌖ {business?.direccion || 'Dirección por confirmar'}</span><span>◷ {business?.horarioAtencion || 'Horario por confirmar'}</span></div>
    <div><h3>Síguenos</h3>{networks.length ? networks.map((network) => <a className="social-link" key={network.nombre} href={network.url} target="_blank" rel="noreferrer">↗ {network.nombre}</a>) : <span>Redes sociales por confirmar</span>}</div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} {business?.nombre || 'El Mundo del Hogar'}. Todos los derechos reservados.</span><span></span></div></footer>;
}
async function HomeContent() {
  const { home, business } = await loadHome();
  const categories: Category[] = home.categorias.length ? home.categorias.slice(0, 6) : categoriesFallback.map((nombre) => ({ nombre }));
  const wa = whatsappUrl(business?.whatsapp || business?.telefono);
  return <>
    <Header business={business}/>
    <main id="inicio">
      <section className="hero"><div className="hero-inner"><div className="hero-copy"><div className="section-kicker hero-kicker"><span>01</span><i/></div><h1>{business?.textoPrincipal || <>Todo para tu hogar<br/><em>en un solo lugar</em></>}</h1><p>{business?.textoSecundario || 'Explora electrodomésticos, muebles y mucho más para tu hogar. Encuentra lo que necesitas y consulta por WhatsApp los detalles de cada producto.'}</p><div className="hero-actions"><a className="white-button" href="#productos">Ver productos <Arrow/></a><a className="whatsapp-button" href={wa || '#contacto'} target={wa ? '_blank' : undefined} rel={wa ? 'noreferrer' : undefined}><WhatsappIcon/> Consultar por WhatsApp</a></div><div className="hero-store-pill"><span>▦</span><b>{home.sucursales.length ? `${home.sucursales.length} sucursales` : 'Encuentra tu tienda'}<small>en la zona oriental</small></b></div><div className="hero-dots" aria-hidden="true"><i/><i/><i/></div></div></div></section>
      <section id="categorias" className="home-section categories-section"><div className="container"><SectionIntro number="02" title="Categorías destacadas" text="Encuentra lo que buscas para cada espacio de tu hogar." href="#categorias" link="Ver todas las categorías"/><div className="category-grid">{categories.map((category, index) => { const src = imageUrl(unwrap(category.iconoImagen)); return <a className="category-card" href="#productos" key={category.documentId || `${category.nombre}-${index}`}><ImageTile src={src} label={category.nombre || 'Categoría'} className={`category-image category-tone-${index % 6}`}/><strong>{category.nombre}</strong></a>; })}</div></div></section>
      <section id="productos" className="home-section products-section"><div className="container"><SectionIntro number="03" title="Productos destacados" text="Lo más buscado en nuestras tiendas esta temporada." href="#productos" link="Ver catálogo completo"/><div className="product-grid">{home.productos.length ? home.productos.slice(0, 4).map((product, i) => <ProductCard key={product.documentId || i} product={product}/>) : productsFallback.map((product) => <ProductCard key={product.name} fallback={product}/>)}</div><div className="product-whatsapp"><WhatsappIcon/><span>¿Te interesa un producto? Consulta sus características y disponibilidad por WhatsApp al <b>{business?.whatsapp || business?.telefono || 'número por confirmar'}</b></span></div></div></section>
      <section id="marcas" className="home-section brands-section"><div className="container"><SectionIntro number="04" title="Marcas" text="Explora el catálogo por marca."/><div className="brand-grid">{home.marcas.length ? home.marcas.slice(0, 6).map((brand, i) => { const logo = imageUrl(unwrap(brand.logo)); return <a href="#productos" className="brand-tile" key={brand.documentId || i}>{logo ? <ImageTile src={logo} label={brand.nombre || 'Marca'} className="brand-logo"/> : brand.nombre}</a>; }) : brandsFallback.map((brand) => <a href="#productos" className="brand-tile" key={brand}>{brand}</a>)}</div></div></section>
      <section id="sucursales" className="home-section branches-section"><div className="container"><SectionIntro number="05" title="Sucursales" text={`Visítanos en cualquiera de nuestras tiendas.`} href="#sucursales" link={`Ver sucursales`}/><div className="branch-grid">{home.sucursales.slice(0, 3).map((branch, i) => <BranchCard key={branch.documentId || i} branch={branch}/>)}{!home.sucursales.length && <p className="empty-branches">Estamos preparando la información de nuestras sucursales.</p>}</div></div></section>
    </main>
    <Footer business={business}/>
  </>;
}
function Loading() { return <main className="loading-shell"><div/><div/><div/></main>; }
export default function Home() { return <Suspense fallback={<Loading/>}><HomeContent/></Suspense>; }