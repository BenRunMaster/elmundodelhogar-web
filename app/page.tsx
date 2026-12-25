import { WhatsappIcon } from '@/components/whatsapp-icon';
import { Suspense } from 'react';
import Link from 'next/link';
import { FeaturedProducts } from '@/components/featured-products';
import { FeaturedCategories } from '@/components/featured-categories';
import { FeaturedBrands } from '@/components/featured-brands';
import { BannerCarousel } from '@/components/banner-carousel';
import { toSlide } from '@/lib/banner';
import { loadHome, whatsappUrl } from '@/lib/strapi';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { DEFAULT_SITE_CONTACT } from '@/lib/site-contact';

export const metadata = {
  title: 'El Mundo del Hogar | Todo para tu hogar en un solo lugar',
  description: 'Electrodomésticos, muebles y artículos para tu hogar. Explora el catálogo y consulta por WhatsApp.',
};


function SectionIntro({ title, text, href, link }: { title: string; text: string; href?: string; link?: string }) {
  return <div className="section-intro"><div className="section-title-row"><div><h2>{title}</h2><p>{text}</p></div>{href && link && <Link className="text-link section-more" href={href}>{link} <Arrow /></Link>}</div></div>;
}
function Arrow() { return <span aria-hidden="true">→</span>; }
async function HomeContent() {
  const { home, business } = await loadHome();
  const slides = home.banners.map(toSlide).filter(slide => slide.wide);
  const wa = whatsappUrl(business?.whatsapp || business?.telefono || DEFAULT_SITE_CONTACT.whatsapp);
  const waMessage = wa ? wa + '?text=' + encodeURIComponent('Hola, quisiera consultar caracteristicas y disponibilidad de un producto destacado.') : '#contacto';
  return <>
    <PublicHeader business={business}/>
    <main id="inicio">
      {slides.length > 0 && <BannerCarousel slides={slides}/>}
      <section id="categorias" className="home-section categories-section"><div className="container"><SectionIntro title="Categorías" text="Explora todas las categorías activas de nuestro catálogo." href="/productos" link="Explorar categorías"/><FeaturedCategories categories={home.categorias}/></div></section>
      <section id="productos" className="home-section products-section"><div className="container"><SectionIntro title="Productos destacados" text="Lo más buscado en nuestras tiendas esta temporada." href="/productos" link="Descubrir el catálogo"/><FeaturedProducts products={home.productos}/><a className="product-whatsapp" href={waMessage} target="_blank" rel="noreferrer"><span className="product-whatsapp-icon"><WhatsappIcon/></span><span className="product-whatsapp-copy"><strong>&#191;Te interesa alguno de estos productos?</strong><small>Consulta sus caracter&iacute;sticas y disponibilidad directamente por WhatsApp.</small></span><span className="product-whatsapp-action">Consultar ahora <Arrow/></span></a></div></section>
      <section id="marcas" className="home-section brands-section"><div className="container"><SectionIntro title="Marcas" text="Explora las marcas activas de nuestro catálogo." href="/productos" link="Ver más"/><FeaturedBrands brands={home.marcas}/></div></section>
    </main>
    <PublicFooter business={business}/>
  </>;
}
function Loading() { return <main className="loading-shell"><div/><div/><div/></main>; }
export default function Home() { return <Suspense fallback={<Loading/>}><HomeContent/></Suspense>; }
