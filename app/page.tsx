import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { imageUrl, loadHome, unwrap, whatsappUrl, type Category, type Product } from '@/lib/strapi';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { DEFAULT_SITE_CONTACT } from '@/lib/site-contact';

export const metadata = {
  title: 'El Mundo del Hogar | Todo para tu hogar en un solo lugar',
  description: 'Electrodomésticos, muebles y artículos para tu hogar. Explora el catálogo y consulta por WhatsApp.',
};

const categoriesFallback: Category[] = [
  { nombre: 'Electrodomésticos', icono: 'air-vent' }, { nombre: 'Muebles', icono: 'sofa' },
  { nombre: 'Tecnología', icono: 'tv' }, { nombre: 'Hogar', icono: 'archive' },
  { nombre: 'Cocina', icono: 'cooking-pot' }, { nombre: 'Dormitorio', icono: 'bed-double' },
  { nombre: 'Cafeteras', icono: 'coffee' }, { nombre: 'Cajas fuertes', icono: 'vault' },
];
const brandsFallback = ['Samsung', 'Whirlpool', 'Mabe', 'LG', 'Oster', 'Sankey'];
const productsFallback = [
  { name: 'Refrigeradora de dos puertas', category: 'Electrodomésticos' },
  { name: 'Sofá de tres plazas', category: 'Muebles' },
  { name: 'Televisor de 50 pulgadas', category: 'Tecnología' },
  { name: 'Licuadora de mesa', category: 'Cocina' },
];

function WhatsappIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>; }
function ImageTile({ src, label, className = '' }: { src: string | null; label: string; className?: string }) {
  return <div className={`image-tile ${className}`} style={{ position: 'relative', ...(className === 'product-image' ? { minHeight: 200, aspectRatio: '1.58', background: 'linear-gradient(145deg,#f7f8fa,#eef2f6)' } : {}) }} role="img" aria-label={label}>{src ? <Image src={src} alt={label} fill sizes="(max-width: 700px) 45vw, 25vw" unoptimized/> : <span>{label}</span>}</div>;
}
function CategoryIcon({ name }: { name?: string }) {
  const key = name?.toLowerCase() || '';
  const cooling = ['air-vent', 'thermometer-snowflake', 'snowflake', 'refrigerator', 'wind'].includes(key);
  const furniture = ['archive', 'vault', 'bed-double', 'table-2', 'sofa'].includes(key);
  const kitchen = ['cooking-pot', 'utensils', 'fork-knife', 'flame', 'egg-fried', 'beef', 'coffee', 'microwave'].includes(key);
  const cleaning = ['robot-vacuum', 'washing-machine', 'shirt'].includes(key);
  const audio = ['speaker', 'boom-box', 'tv'].includes(key);
  const mobility = key === 'bike';
  return <svg className="category-icon-svg" viewBox="0 0 72 72" fill="none" aria-hidden="true">
    {cooling && <>{key === 'air-vent' ? <><rect x="11" y="18" width="50" height="36" rx="7"/><path d="M21 26v20m10-20v20m10-20v20m10-20v20"/><path d="M19 60c5-5 9 5 14 0s9 5 14 0 8 2 9 3"/></> : key === 'wind' ? <><circle cx="36" cy="36" r="5"/><path d="M36 31c-3-12 0-20 7-20 8 0 9 10 1 20m-3 8c12-3 20 0 20 7 0 8-10 9-20 1m-10-3c3 12 0 20-7 20-8 0-9-10-1-20m3-10C14 37 6 34 6 27c0-8 10-9 20-1"/></> : <><rect x="20" y="10" width="32" height="52" rx="7"/><path d="M20 34h32M27 18v10m0 10v8m19-18v8m-9-1v27"/>{key === 'refrigerator' && <path d="M25 39v5"/>}{key === 'thermometer-snowflake' && <path d="M36 14v16m-7-12 14 8m0-8-14 8"/>}{key === 'snowflake' && <path d="m36 14 0 16m-7-12 14 8m0-8-14 8"/>}</>}</>}
    {furniture && <>{key === 'bed-double' ? <><path d="M12 48V28a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v20M12 39h48M17 48v8m43-8v8"/><path d="M18 31h15v8H18zm21 0h15v8H39z"/></> : key === 'table-2' ? <><path d="M12 28h48v8H12zM18 36v22m36-22v22M20 20h32"/></> : key === 'sofa' ? <><path d="M17 37v-8a6 6 0 0 1 6-6h26a6 6 0 0 1 6 6v8a7 7 0 0 1 5 7v9H12v-9a7 7 0 0 1 5-7Z"/><path d="M20 38h32M19 53v6m34-6v6"/></> : <><path d="M18 13h36v48H18zM25 21h22v10H25zM25 38h22m-22 8h22m-22 8h13"/></>}</>}
    {kitchen && <>{key === 'microwave' ? <><rect x="11" y="18" width="50" height="37" rx="5"/><rect x="17" y="24" width="32" height="25" rx="2"/><circle cx="54" cy="29" r="2"/><circle cx="54" cy="38" r="2"/><circle cx="54" cy="47" r="2"/></> : key === 'coffee' ? <><path d="M20 25h31v22a12 12 0 0 1-12 12h-7a12 12 0 0 1-12-12V25Zm31 5h4a7 7 0 0 1 0 14h-5M26 17h19"/><path d="M28 11v5m9-5v5m9-5v5"/></> : ['flame', 'egg-fried', 'beef'].includes(key) ? <><path d="M36 11c5 10-3 12 4 20 2-5 6-7 7-12 9 9 13 18 9 28-3 9-11 14-20 14S18 55 16 46c-2-9 3-19 13-27-1 9 2 12 5 15 4-7 0-14 2-23Z"/><path d="M28 48c0-5 4-9 8-11 5 4 8 8 8 12a8 8 0 0 1-16-1Z"/></> : <><path d="M14 33h44l-5 21H19l-5-21Z"/><path d="M11 29c0-5 5-8 10-6 3-6 10-6 14 0 4-6 11-6 15 0 5-2 11 1 11 6v4H11v-4Z"/><path d="M24 44h24"/></>}</>}
    {cleaning && <>{key === 'shirt' ? <><path d="m24 15 12 5 12-5 13 10-8 10-6-4v26H25V31l-6 4-8-10 13-10Z"/><path d="M30 19c0 8 12 8 12 0"/></> : key === 'robot-vacuum' ? <><circle cx="36" cy="37" r="23"/><circle cx="36" cy="37" r="14"/><path d="M30 16h12M15 46l8 2m34-2-8 2M27 37h18M36 28v18"/></> : <><rect x="13" y="12" width="46" height="48" rx="8"/><circle cx="36" cy="37" r="13"/><circle cx="36" cy="37" r="7"/><path d="M21 21h6m18 0h6M22 53h4m20 0h4"/></>}</>}
    {audio && <>{key === 'tv' ? <><rect x="11" y="14" width="50" height="37" rx="4"/><path d="M28 61h16m-8-10v10M24 8l12 6L48 8"/></> : <><rect x="18" y="10" width="36" height="52" rx="5"/><circle cx="36" cy="29" r="9"/><circle cx="36" cy="49" r="5"/><path d="M25 16h3m16 0h3"/></>}</>}
    {mobility && <><circle cx="19" cy="48" r="11"/><circle cx="54" cy="48" r="11"/><path d="m19 48 12-21 12 21H19Zm12-21h11l12 21M27 21h8"/><circle cx="31" cy="27" r="2"/></>}
    {!cooling && !furniture && !kitchen && !cleaning && !audio && !mobility && <><path d="M14 36 36 16l22 20v23H14V36Z"/><path d="M29 59V42h14v17M22 34h28"/></>}
  </svg>;
}
function SectionIntro({ title, text, href, link }: { title: string; text: string; href?: string; link?: string }) {
  return <div className="section-intro"><div className="section-title-row"><div><h2>{title}</h2><p>{text}</p></div>{href && link && <Link className="text-link section-more" href={href}>{link} <Arrow /></Link>}</div></div>;
}
function Arrow() { return <span aria-hidden="true">→</span>; }
function ProductCard({ product, fallback }: { product?: Product; fallback?: { name: string; category: string } }) {
  const category = unwrap<Category>(product?.categoria)?.nombre || fallback?.category || 'Producto';
  const brand = unwrap(product?.marca)?.nombre?.trim();
  const image = imageUrl(unwrap(product?.imagenPrincipal));
  const href = product?.documentId ? `/productos/${product.documentId}` : '#productos';
  return <article className="product-card"><Link href={href} aria-label={`Ver ${product?.nombre || fallback?.name}`} style={{position:'relative'}}><ImageTile src={image} label="Imagen del producto" className="product-image"/>{brand && <span className="product-brand-badge" style={{position:'absolute',top:7,left:7,zIndex:3,display:'inline-flex',alignItems:'center',minHeight:22,padding:'3px 9px',border:'1px solid #b78a27',borderRadius:999,color:'#111827',background:'linear-gradient(135deg,#d5ad48 0%,#f8e7a0 28%,#d5ae4c 55%,#f2db88 76%,#bd902e 100%)',boxShadow:'0 2px 7px #8e6c271c,inset 0 1px #fff8',fontFamily:'var(--font-ui)',fontSize:'.75em',fontWeight:500,lineHeight:1,letterSpacing:'.025em',textTransform:'uppercase'}}>{brand}</span>}{product?.destacado && <span className="product-featured-badge" style={{position:'absolute',top:7,right:7,zIndex:3,display:'inline-flex',alignItems:'center',minHeight:22,padding:'3px 9px',border:'1px solid #b78a27',borderRadius:999,color:'#111827',background:'linear-gradient(135deg,#d5ad48 0%,#f8e7a0 28%,#d5ae4c 55%,#f2db88 76%,#bd902e 100%)',boxShadow:'0 2px 7px #8e6c271c,inset 0 1px #fff8',fontFamily:'var(--font-ui)',fontSize:'.75em',fontWeight:500,lineHeight:1,letterSpacing:'.025em',textTransform:'uppercase'}}>Destacado</span>}</Link><div className="product-copy" style={{padding:'9px 12px 10px'}}><small style={{display:'flex',alignItems:'center',gap:8,marginBottom:3,color:'#61708b',fontSize:'.8em',fontWeight:400,lineHeight:1,letterSpacing:'.035em',textTransform:'uppercase'}}><i aria-hidden="true" style={{width:24,height:2,flex:'none',background:'var(--yellow)'}}/>{category}</small><h3 style={{minHeight:'2.2em',margin:0,color:'var(--navy)',fontFamily:'var(--font-ui)',fontSize:'1.1em',fontWeight:700,lineHeight:1.05,letterSpacing:0}}>{product?.nombre || fallback?.name}</h3></div><Link className="product-reveal" href={href} aria-label={`Ver ${product?.nombre || fallback?.name}`}><span>Ver</span></Link></article>;
}
async function HomeContent() {
  const { home, business } = await loadHome();
  const categories: Category[] = home.categorias.length ? home.categorias.slice(0, 8) : categoriesFallback;
  const wa = whatsappUrl(business?.whatsapp || business?.telefono || DEFAULT_SITE_CONTACT.whatsapp);
  const waMessage = wa ? wa + '?text=' + encodeURIComponent('Hola, quisiera consultar caracteristicas y disponibilidad de un producto destacado.') : '#contacto';
  return <>
    <PublicHeader business={business}/>
    <main id="inicio">
      <section className="hero"><div className="hero-inner"><div className="hero-copy"><h1>{business?.textoPrincipal || <>Todo para tu hogar<br/><em>en un solo lugar</em></>}</h1><p>{business?.textoSecundario || 'Explora electrodomésticos, muebles y mucho más para tu hogar. Encuentra lo que necesitas y consulta por WhatsApp los detalles de cada producto.'}</p><div className="hero-actions"><Link className="white-button" href="/productos">Ver productos</Link><a className="whatsapp-button" href={wa || '#contacto'} target={wa ? '_blank' : undefined} rel={wa ? 'noreferrer' : undefined}><WhatsappIcon/> Consultar por WhatsApp</a></div><div className="hero-dots" aria-hidden="true"><i/><i/><i/></div></div></div></section>
      <section id="categorias" className="home-section categories-section"><div className="container"><SectionIntro title="Categorías destacadas" text="Encuentra lo que buscas para cada espacio de tu hogar." href="/productos" link="Explorar categorías"/><div className="category-grid category-grid-eight">{categories.map((category, index) => { const categoryHref = category.documentId ? `/productos?categoria=${encodeURIComponent(category.documentId)}` : "/productos"; return <Link className="category-item" href={categoryHref} key={category.documentId || `${category.nombre}-${index}`}><span className="category-icon-wrap"><CategoryIcon name={category.icono}/></span><strong>{category.nombre}</strong></Link>; })}</div></div></section>
      <section id="productos" className="home-section products-section"><div className="container"><SectionIntro title="Productos destacados" text="Lo más buscado en nuestras tiendas esta temporada." href="/productos" link="Descubrir el catálogo"/><div className="product-grid">{home.productos.length ? home.productos.slice(0, 4).map((product, i) => <ProductCard key={product.documentId || i} product={product}/>) : productsFallback.map((product) => <ProductCard key={product.name} fallback={product}/>)}</div><a className="product-whatsapp" href={waMessage} target="_blank" rel="noreferrer"><span className="product-whatsapp-icon"><WhatsappIcon/></span><span className="product-whatsapp-copy"><strong>&#191;Te interesa alguno de estos productos?</strong><small>Consulta sus caracter&iacute;sticas y disponibilidad directamente por WhatsApp.</small></span><span className="product-whatsapp-action">Consultar ahora <Arrow/></span></a></div></section>
      <section id="marcas" className="home-section brands-section"><div className="container"><SectionIntro title="Marcas" text="Explora las marcas." href="/productos" link="Ver más"/><div className="brand-grid">{home.marcas.length ? home.marcas.slice(0, 6).map((brand, i) => { const brandHref = brand.documentId ? `/productos?marca=${encodeURIComponent(brand.documentId)}` : "/productos"; return <Link href={brandHref} className="brand-tile" key={brand.documentId || i}>{brand.nombre}</Link>; }) : brandsFallback.map((brand) => <Link href="/productos" className="brand-tile" key={brand}>{brand}</Link>)}</div></div></section>
    </main>
    <PublicFooter business={business}/>
  </>;
}
function Loading() { return <main className="loading-shell"><div/><div/><div/></main>; }
export default function Home() { return <Suspense fallback={<Loading/>}><HomeContent/></Suspense>; }
