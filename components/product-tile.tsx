import Image from 'next/image';
import Link from 'next/link';
import { imageUrl, unwrap, type Category, type Product } from '@/lib/strapi';

type ProductFallback = { name: string; category: string; destacado?: boolean };

export function ProductTile({ product, fallback }: { product?: Product; fallback?: ProductFallback }) {
  const category = unwrap<Category>(product?.categoria)?.nombre || fallback?.category || 'Producto';
  const brand = unwrap(product?.marca)?.nombre?.trim();
  const image = imageUrl(unwrap(product?.imagenPrincipal));
  const name = product?.nombre || fallback?.name || 'Producto';
  const href = product?.documentId ? `/productos/${encodeURIComponent(product.documentId)}` : '/productos';
  const showPrice = product?.mostrarPrecio !== false && product?.precio !== undefined && product?.precio !== null;
  const price = showPrice ? new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' }).format(Number(product?.precio)) : null;
  const featured = product?.destacado ?? fallback?.destacado ?? false;

  return <article className="catalog-product-card">
    <Link href={href} className="catalog-product-image" aria-label={`Ver ${name}`}>
      {image ? <Image src={image} alt={name} fill sizes="(max-width: 700px) 50vw, (max-width: 1000px) 33vw, 25vw" unoptimized/> : <span>Imagen del producto</span>}
      {brand && <span className="catalog-brand-badge">{brand}</span>}
      {featured && <b className="catalog-featured-label">Destacado</b>}
    </Link>
    <div className="catalog-product-copy">
      {category && <small className="catalog-product-category">{category}</small>}
      <h2><Link href={href}>{name}</Link></h2>
      {price && <strong className="catalog-product-price">{price}</strong>}
    </div>
    <Link className="product-reveal catalog-product-reveal" href={href} aria-label={`Ver ${name}`}><span>Ver</span></Link>
  </article>;
}
