import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { ProductGallery } from '@/components/product-gallery';
import { ProductDetailTabs } from '@/components/product-detail-tabs';
import { DEFAULT_SITE_CONTACT } from '@/lib/site-contact';
import { imageUrl, loadProduct, loadContactContent, unwrap, whatsappUrl, type DescriptionBlock, type Media, type Product } from '@/lib/strapi';

type Props = { params: Promise<{ documentId: string }> };

export const instant = false;

function mediaList(product: Product) {
  const primary = imageUrl(unwrap(product.imagenPrincipal));
  const galleryValue = product.galeria;
  const gallery = Array.isArray(galleryValue) ? galleryValue : galleryValue?.data || [];
  const sources = [primary, ...gallery.map((item) => imageUrl(unwrap<Media>(item)))].filter((item): item is string => Boolean(item));
  return [...new Set(sources)].map((url, index) => ({ url, alt: `${product.nombre || 'Producto'}${index ? `, imagen ${index + 1}` : ''}` }));
}

function richText(blocks?: DescriptionBlock[]) {
  return (blocks || []).map((block) => (block.children || []).map((child) => child.text || '').join('')).filter(Boolean);
}

function BenefitIcon({ kind }: { kind: 'warranty' | 'payment' | 'store' }) {
  if (kind === 'warranty') return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"/><path d="m8.5 12 2.3 2.3 4.8-5"/></svg>;
  if (kind === 'payment') return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-13 6h4"/></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18l-2-6H5l-2 6Zm2 0v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg>;
}

function ProductDetail({ product, business }: { product: Product; business: Awaited<ReturnType<typeof loadContactContent>>['business'] }) {
  const category = unwrap(product.categoria);
  const brand = unwrap(product.marca);
  const description = richText(product.descripcion);
  const phone = business?.whatsapp || business?.telefono || DEFAULT_SITE_CONTACT.whatsapp;
  const baseWhatsApp = whatsappUrl(phone);
  const message = `Hola, me interesa ${product.nombre || 'este producto'} (código ${product.codigoInterno || 'por confirmar'}). ¿Está disponible?`;
  const whatsapp = baseWhatsApp ? `${baseWhatsApp}?text=${encodeURIComponent(message)}` : null;
  const showPrice = product.mostrarPrecio !== false && product.precio !== undefined && product.precio !== null;
  const price = showPrice ? new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' }).format(Number(product.precio)) : null;
  const features = product.caracteristicas || [];
  const availability = product.disponibilidad || 'Consultar en tienda';

  return <>
    <PublicHeader business={business} active="productos"/>
    <main className="product-detail-page">
      <div className="product-detail-container">
        <nav className="product-breadcrumb" aria-label="Ruta de navegación"><Link href="/">Inicio</Link><span>›</span><Link href="/#categorias">{category?.nombre || 'Catálogo'}</Link><span>›</span><span>{product.nombre}</span></nav>
        <div className="product-detail-grid">
          <section className="product-visual-column" aria-label="Imágenes del producto"><ProductGallery images={mediaList(product)}/></section>
          <section className="product-info-column">
            <ProductDetailTabs details={<>
              <div className="product-heading"><span className="product-kicker">{product.destacado ? 'DESTACADO' : 'EL MUNDO DEL HOGAR'}</span><h1>{product.nombre}</h1><p className="product-code">Código: <b>{product.codigoInterno || 'Por confirmar'}</b></p><div className="product-tags">{brand?.nombre && <span>Marca <b>{brand.nombre}</b></span>}{category?.nombre && <span>Categoría <b>{category.nombre}</b></span>}</div>{price && <p className="product-price">{price}</p>}</div>
              <div className="product-info-lower">
                <div className="product-description"><div className="detail-section-title"><h2>Descripción</h2></div>{description.length ? description.map((paragraph, index) => <p key={index}>{paragraph}</p>) : <p>Consulta con nuestro equipo para conocer más detalles de este producto.</p>}</div>
                <aside className="product-side-info">
                  <section className="availability-card"><div className="availability-heading"><div className="detail-section-title"><h2>Disponibilidad</h2></div><span className={`availability-pill ${availability === 'Disponible' ? 'is-available' : 'is-consult'}`}><i/>{availability}</span></div><p>También puedes consultar en nuestras sucursales.</p>{whatsapp ? <a className="product-whatsapp-button" href={whatsapp} target="_blank" rel="noreferrer"><WhatsAppIcon/> Consultar por WhatsApp</a> : <p className="whatsapp-missing">El contacto por WhatsApp estará disponible próximamente.</p>}</section>
                  <div className="product-benefits"><article><span><BenefitIcon kind="warranty"/></span><div><h3>Garantía oficial</h3><p>Producto con garantía.</p></div></article><article><span><BenefitIcon kind="payment"/></span><div><h3>Múltiples formas de pago</h3><p>Tarjetas de crédito, débito y más.</p></div></article><article><span><BenefitIcon kind="store"/></span><div><h3>Disponible en sucursales</h3><p>Consulta la disponibilidad.</p></div></article></div>
                </aside>
              </div>
            </>} features={<section className="product-features-section"><div className="detail-section-title"><h2>Características</h2></div><table className="product-spec-table"><thead><tr><th>Característica</th><th>Detalle</th></tr></thead><tbody>{features.map((feature, index) => <tr key={`${feature.nombre}-${index}`}><th scope="row">{feature.nombre}</th><td>{feature.valor || '—'}</td></tr>)}</tbody></table></section>}/>
          </section>
        </div>
      </div>
    </main>
    <PublicFooter business={business}/>
  </>;
}

function WhatsAppIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>; }

async function ProductContent({ documentId }: { documentId: string }) {
  const [product, { business }] = await Promise.all([loadProduct(documentId), loadContactContent()]);
  if (!product) notFound();
  return <ProductDetail product={product} business={business}/>;
}

function Loading() { return <main className="product-loading"><div/><div/></main>; }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { documentId } = await params;
  const product = await loadProduct(documentId);
  return { title: product?.nombre ? `${product.nombre} | El Mundo del Hogar` : 'Producto | El Mundo del Hogar', description: product?.codigoInterno ? `Consulta características y disponibilidad de ${product.nombre}. Código ${product.codigoInterno}.` : 'Consulta los productos de El Mundo del Hogar.' };
}

export default async function ProductPage({ params }: Props) {
  const { documentId } = await params;
  return <Suspense fallback={<Loading/>}><ProductContent documentId={documentId}/></Suspense>;
}
