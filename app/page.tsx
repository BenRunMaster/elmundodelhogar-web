import { Suspense } from 'react';
import Link from 'next/link';
import { FeaturedProducts } from '@/components/featured-products';
import { FeaturedCategories } from '@/components/featured-categories';
import { loadHome, whatsappUrl } from '@/lib/strapi';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { DEFAULT_SITE_CONTACT } from '@/lib/site-contact';

export const metadata = {
  title: 'El Mundo del Hogar | Todo para tu hogar en un solo lugar',
  description: 'Electrodomésticos, muebles y artículos para tu hogar. Explora el catálogo y consulta por WhatsApp.',
};

const brandsFallback = ['Samsung', 'Whirlpool', 'Mabe', 'LG', 'Oster', 'Sankey'];

function WhatsappIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>; }
function SectionIntro({ title, text, href, link }: { title: string; text: string; href?: string; link?: string }) {
  return <div className="section-intro"><div className="section-title-row"><div><h2>{title}</h2><p>{text}</p></div>{href && link && <Link className="text-link section-more" href={href}>{link} <Arrow /></Link>}</div></div>;
}
function Arrow() { return <span aria-hidden="true">→</span>; }
async function HomeContent() {
  const { home, business } = await loadHome();
  const wa = whatsappUrl(business?.whatsapp || business?.telefono || DEFAULT_SITE_CONTACT.whatsapp);
  const waMessage = wa ? wa + '?text=' + encodeURIComponent('Hola, quisiera consultar caracteristicas y disponibilidad de un producto destacado.') : '#contacto';
  return <>
    <PublicHeader business={business}/>
    <main id="inicio">
      <section className="hero"><div className="hero-inner"><div className="hero-copy"><h1>{business?.textoPrincipal || <>Todo para tu hogar<br/><em>en un solo lugar</em></>}</h1><p>{business?.textoSecundario || 'Explora electrodomésticos, muebles y mucho más para tu hogar. Encuentra lo que necesitas y consulta por WhatsApp los detalles de cada producto.'}</p><div className="hero-actions"><Link className="white-button" href="/productos">Ver productos</Link><a className="whatsapp-button" href={wa || '#contacto'} target={wa ? '_blank' : undefined} rel={wa ? 'noreferrer' : undefined}><WhatsappIcon/> Consultar por WhatsApp</a></div><div className="hero-dots" aria-hidden="true"><i/><i/><i/></div></div></div></section>
      <section id="categorias" className="home-section categories-section"><div className="container"><SectionIntro title="Categorías" text="Explora todas las categorías activas de nuestro catálogo." href="/productos" link="Explorar categorías"/><FeaturedCategories categories={home.categorias}/></div></section>
      <section id="productos" className="home-section products-section"><div className="container"><SectionIntro title="Productos destacados" text="Lo más buscado en nuestras tiendas esta temporada." href="/productos" link="Descubrir el catálogo"/><FeaturedProducts products={home.productos}/><a className="product-whatsapp" href={waMessage} target="_blank" rel="noreferrer"><span className="product-whatsapp-icon"><WhatsappIcon/></span><span className="product-whatsapp-copy"><strong>&#191;Te interesa alguno de estos productos?</strong><small>Consulta sus caracter&iacute;sticas y disponibilidad directamente por WhatsApp.</small></span><span className="product-whatsapp-action">Consultar ahora <Arrow/></span></a></div></section>
      <section id="marcas" className="home-section brands-section"><div className="container"><SectionIntro title="Marcas" text="Explora las marcas." href="/productos" link="Ver más"/><div className="brand-grid">{home.marcas.length ? home.marcas.slice(0, 6).map((brand, i) => { const brandHref = brand.documentId ? `/productos?marca=${encodeURIComponent(brand.documentId)}` : "/productos"; return <Link href={brandHref} className="brand-tile" key={brand.documentId || i}>{brand.nombre}</Link>; }) : brandsFallback.map((brand) => <Link href="/productos" className="brand-tile" key={brand}>{brand}</Link>)}</div></div></section>
    </main>
    <PublicFooter business={business}/>
  </>;
}
function Loading() { return <main className="loading-shell"><div/><div/><div/></main>; }
export default function Home() { return <Suspense fallback={<Loading/>}><HomeContent/></Suspense>; }
