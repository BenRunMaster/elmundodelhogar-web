import Link from 'next/link';
import Image from 'next/image';
import type { Business } from '@/lib/strapi';
import { whatsappUrl } from '@/lib/strapi';
import { DEFAULT_SITE_CONTACT } from '@/lib/site-contact';

function WhatsAppIcon() {
  return <svg className="contact-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>;
}

export function PublicHeader({ business, active }: { business: Business | null; active?: 'contacto' | 'sucursales' | 'productos' }) {
  const contact = business?.whatsapp || business?.telefono || DEFAULT_SITE_CONTACT.whatsapp;
  const wa = whatsappUrl(contact);
  return <header className="site-header">
    <div className="header-main"><div className="header-inner">
      <Link className="brand-lockup" href="/" aria-label={business?.nombre || 'El Mundo del Hogar'}><Image className="site-brand-logo" src="/images/logo-horizontal-el-mundo-del-hogar-tipografia.png" alt="El Mundo del Hogar · El que más barato vende" width={434} height={145} priority/><Image className="site-brand-emblem" src="/images/emblema-hogar.png" alt="" width={64} height={64} priority/></Link>
      <form className="search-wrap" action="/productos" method="get"><span className="search-icon" aria-hidden="true">⌕</span><input name="q" aria-label="Buscar productos por nombre o código" placeholder="Buscar productos por nombre o código"/><button type="submit">Buscar</button></form>
      <details className="mobile-menu"><summary aria-label="Abrir menú">☰</summary><nav><Link href="/productos">Productos</Link><Link href="/#categorias">Categorías</Link><Link href="/sucursales">Sucursales</Link><Link href="/contacto">Contáctanos</Link></nav></details>
    </div></div>
    <div className="nav-row"><nav className="nav-inner" aria-label="Navegación principal"><Link href="/productos" aria-current={active === 'productos' ? 'page' : undefined}>Productos</Link><Link href="/#categorias">Categorías</Link><Link href="/sucursales" aria-current={active === 'sucursales' ? 'page' : undefined}>Sucursales</Link><Link href="/contacto" aria-current={active === 'contacto' ? 'page' : undefined}>Contáctanos</Link><span className="nav-spacer"/>{wa && <Link className="nav-contact" href={wa} target="_blank" rel="noreferrer"><WhatsAppIcon/><span>Atenci&#243;n por WhatsApp</span><b>{contact}</b></Link>}</nav></div>
  </header>;
}

export function PublicFooter({ business }: { business: Business | null }) {
  const configuredNetworks = (business?.redesSociales || []).filter((item) => item.activo && item.url);
  const networks = configuredNetworks.length ? configuredNetworks : [{ nombre: DEFAULT_SITE_CONTACT.facebookName, url: DEFAULT_SITE_CONTACT.facebookUrl }];
  const whatsapp = business?.whatsapp || DEFAULT_SITE_CONTACT.whatsapp;
  const wa = whatsappUrl(whatsapp);
  return <footer id="contacto" className="site-footer"><div className="footer-inner">
    <div className="footer-brand"><Link className="brand-lockup" href="/" aria-label={business?.nombre || 'El Mundo del Hogar'}><Image className="site-brand-logo" src="/images/logo-horizontal-el-mundo-del-hogar-tipografia.png" alt="El Mundo del Hogar · El que más barato vende" width={434} height={145}/><Image className="site-brand-emblem" src="/images/emblema-hogar.png" alt="" width={64} height={64}/></Link><p>{business?.descripcion || 'Electrodomésticos, muebles y artículos para tu hogar, en un solo lugar.'}</p></div>
    <div><h3>Enlaces rápidos</h3><Link href="/#categorias">Categorías</Link><Link href="/#marcas">Marcas</Link><Link href="/#sucursales">Sucursales</Link><Link href="/contacto">Contáctanos</Link></div>
    <div><h3>Contáctanos</h3>{wa ? <Link href={wa} target="_blank" rel="noreferrer"><WhatsAppIcon/> WhatsApp {whatsapp}</Link> : <span>WhatsApp: por confirmar</span>}<Link href={`mailto:${business?.correoContacto || DEFAULT_SITE_CONTACT.email}`}>✉ {business?.correoContacto || DEFAULT_SITE_CONTACT.email}</Link><span>⌖ {business?.direccion || DEFAULT_SITE_CONTACT.address}</span><span>◷ {business?.horarioAtencion || DEFAULT_SITE_CONTACT.hours}</span></div>
    <div><h3>Síguenos</h3>{networks.length ? networks.map((network) => <Link className="social-link" key={network.nombre} href={network.url || '#'} target="_blank" rel="noreferrer">↗ {network.nombre}</Link>) : <span>Redes sociales por confirmar</span>}</div>
  </div><div className="footer-bottom"><span>© {new Date().getFullYear()} {business?.nombre || 'El Mundo del Hogar'}. Todos los derechos reservados.</span><span>El Salvador</span></div></footer>;
}
