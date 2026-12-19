import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import ContactForm from '@/components/contact-form';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { imageUrl, loadContactContent, unwrap, whatsappUrl, type Branch } from '@/lib/strapi';
import { DEFAULT_SITE_CONTACT } from '@/lib/site-contact';

export const metadata: Metadata = {
  title: 'Contáctanos | El Mundo del Hogar',
  description: 'Comunícate con El Mundo del Hogar por WhatsApp, teléfono o correo, o envíanos un mensaje.',
};

function Icon({ kind }: { kind: 'whatsapp' | 'phone' | 'mail' | 'pin' | 'clock' | 'star' | 'truck' | 'heart' | 'shield' }) {
  const paths = {
    whatsapp: <><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></>,
    phone: <><path d="M5 3h4l2 5-2.5 1.7a15 15 0 0 0 5.8 5.8L16 13l5 2v4a2 2 0 0 1-2.2 2A18 18 0 0 1 3 5.2 2 2 0 0 1 5 3Z"/></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    star: <><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/></>,
    truck: <><path d="M3 6h11v12H3zM14 10h4l3 3v5h-7z"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="17.5" cy="18" r="1.5"/></>,
    heart: <><path d="M20.8 8.8c0 5-8.8 11-8.8 11s-8.8-6-8.8-11a4.8 4.8 0 0 1 8.8-2.6 4.8 4.8 0 0 1 8.8 2.6Z"/></>,
    shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
  };
  return <svg className={`contact-icon contact-icon-${kind}`} viewBox="0 0 24 24" aria-hidden="true">{paths[kind]}</svg>;
}
function Kicker({ children }: { number: string; children: string }) {
  return <div className="contact-kicker"><i/><b>{children}</b></div>;
}
function WhatsAppChatPreview({ businessName }: { businessName: string }) {
  return <aside className="chat-preview" aria-label="Conversación ilustrativa de atención por WhatsApp">
    <div className="chat-preview-head"><Image className="chat-avatar" src="/images/emblema-hogar.png" alt="" width={36} height={36}/><span><b>{businessName}</b><small>Atención por WhatsApp</small></span></div>
    <div className="chat-conversation" aria-hidden="true">
      <div className="chat-message chat-customer chat-message-one">Buenas, ¿tienen disponible la refrigeradora Samsung de 14 pies?</div>
      <div className="chat-message chat-store chat-message-two">¡Hola! Sí, podemos ayudarte. ¿En qué sucursal deseas consultar?</div>
      <div className="chat-message chat-customer chat-message-three">En Usulután, por favor.</div>
      <div className="chat-message chat-store chat-message-four">¡Perfecto! Te compartimos la información de Casa Matriz.</div>
      <div className="chat-message chat-customer chat-message-five">¡Gracias! Ahora les escribo por WhatsApp.</div>
    </div>
    <small className="chat-preview-note">Vista ilustrativa de atención</small>
  </aside>;
}
function BranchMosaic({ branches }: { branches: Branch[] }) {
  if (!branches.length) {
    const mapPoint = '13.344274,-88.439244';
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapPoint)}`;
    return <div className="branch-map-card">
      <div className="branch-map-viewport">
        <iframe title="Mapa de Casa Matriz en Usulután" src={`https://www.google.com/maps?q=${mapPoint}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/>
        <span className="branch-map-label"><Icon kind="pin"/><span><b>Casa Matriz</b><small>Usulután, El Salvador</small></span></span>
        <a className="branch-map-action" href={directionsUrl} target="_blank" rel="noreferrer">Cómo llegar <span aria-hidden="true">↗</span></a>
      </div>
      <div className="branch-map-address"><span className="branch-map-address-icon"><Icon kind="pin"/></span><span><b>Visítanos en Usulután</b><small>{DEFAULT_SITE_CONTACT.address}</small></span></div>
    </div>;
  }
  return <div className="branch-mosaic">{branches.slice(0, 5).map((branch, index) => <a href={branch.latitud && branch.longitud ? `https://www.google.com/maps?q=${branch.latitud},${branch.longitud}` : '#canales'} className={`branch-mosaic-item branch-mosaic-${index}`} key={branch.documentId || branch.nombre}><span className="branch-mosaic-pin"><Icon kind="pin"/></span><strong>{branch.nombre}</strong><small>{branch.ciudad}</small></a>)}</div>;
}
async function ContactPageContent() {
  const { business, branches } = await loadContactContent();
  const whatsapp = business?.whatsapp || branches[0]?.telefono || DEFAULT_SITE_CONTACT.whatsapp;
  const waLink = whatsappUrl(whatsapp);
  const phone = business?.telefono || branches[0]?.telefono || DEFAULT_SITE_CONTACT.phone;
  const address = branches[0]?.direccion || business?.direccion || DEFAULT_SITE_CONTACT.address;
  const city = branches[0]?.ciudad || DEFAULT_SITE_CONTACT.city;
  const socialLinks = (business?.redesSociales || []).filter((item) => item.activo && item.url);
  const social = socialLinks.length ? socialLinks : [{ nombre: DEFAULT_SITE_CONTACT.facebookName, url: DEFAULT_SITE_CONTACT.facebookUrl }];
  const institutionalImage = imageUrl(unwrap(business?.imagenInstitucional));
  return <>
    <PublicHeader business={business} active="contacto"/>
    <main className="contact-page">
      <section className="contact-hero"><div className="contact-hero-inner"><div className="contact-hero-copy"><Kicker number="01">CONTACTO</Kicker><h1>Contáctanos</h1><p>Estamos para ayudarte. Puedes comunicarte con nosotros a través de nuestros canales de atención o enviarnos un mensaje.</p><div className="contact-hero-actions">{waLink && <a className="contact-wa-button" href={waLink} target="_blank" rel="noreferrer"><Icon kind="whatsapp"/> Escribir por WhatsApp</a>}<a className="contact-light-button" href="#canales"><Icon kind="pin"/> Ver sucursales</a></div></div><WhatsAppChatPreview businessName={business?.nombre || 'El Mundo del Hogar'}/></div></section>
      <section className="contact-about"><div className="contact-about-inner"><div className="branch-collage"><BranchMosaic branches={branches}/></div><div className="about-copy"><Kicker number="02">NOSOTROS</Kicker><h2>Sobre nosotros</h2><p className="about-lead">{business?.textoPrincipal || business?.descripcion || 'En El Mundo del Hogar nos dedicamos a ofrecer productos de calidad para tu hogar, con las mejores marcas, atención personalizada y precios accesibles.'}</p><p>{business?.textoSecundario || 'Trabajamos para acompañar a las familias salvadoreñas con soluciones para cada espacio del hogar, brindando atención cercana y personalizada.'}</p>{business?.eslogan && <strong className="business-slogan">◆ {business.eslogan}</strong>}</div>{institutionalImage && <div className="institutional-image" style={{ backgroundImage: `url("${institutionalImage}")` }} role="img" aria-label="Imagen institucional de El Mundo del Hogar"/>}</div></section>
      <section className="values-section"><div className="container"><Kicker number="03">NUESTRO VALOR</Kicker><h2>Lo que nos hace diferentes</h2><p className="values-intro">Trabajamos cada día para brindarte una mejor experiencia de compra.</p><div className="value-grid"><article><div className="value-icon"><Icon kind="star"/></div><h3>Productos de calidad</h3><p>Las mejores marcas para tu hogar.</p></article><article><div className="value-icon"><Icon kind="truck"/></div><h3>Variedad en un solo lugar</h3><p>Electrodomésticos, muebles, tecnología y más.</p></article><article><div className="value-icon"><Icon kind="heart"/></div><h3>Atención personalizada</h3><p>Te acompañamos en cada paso de tu compra.</p></article><article><div className="value-icon"><Icon kind="shield"/></div><h3>Confianza y respaldo</h3><p>Comprometidos con tu satisfacción.</p></article></div></div></section>
      <section className="contact-details" id="canales"><div className="contact-details-inner"><div className="channels-column"><Kicker number="04">CONTÁCTANOS</Kicker><h2>Nuestros canales de atención</h2><p className="channels-intro">Elige la forma que prefieras para comunicarte con nosotros.</p><div className="channel-list">
        {waLink ? <a className="channel-item" href={waLink} target="_blank" rel="noreferrer"><span className="channel-icon green"><Icon kind="whatsapp"/></span><span><b>WhatsApp</b><small>{whatsapp}</small><em>La forma más rápida de consultar</em></span></a> : <div className="channel-item"><span className="channel-icon green"><Icon kind="whatsapp"/></span><span><b>WhatsApp</b><small>Información por confirmar</small></span></div>}
        {phone ? <a className="channel-item" href={`tel:${phone.replace(/[^+\d]/g, '')}`}><span className="channel-icon"><Icon kind="phone"/></span><span><b>Teléfono</b><small>{phone}</small><em>{business?.horarioAtencion || DEFAULT_SITE_CONTACT.hours}</em></span></a> : <div className="channel-item"><span className="channel-icon"><Icon kind="phone"/></span><span><b>Teléfono</b><small>Información por confirmar</small></span></div>}
        <a className="channel-item" href={`mailto:${business?.correoContacto || DEFAULT_SITE_CONTACT.email}`}><span className="channel-icon"><Icon kind="mail"/></span><span><b>Correo electrónico</b><small>{business?.correoContacto || DEFAULT_SITE_CONTACT.email}</small><em>Escríbenos cuando lo necesites</em></span></a>
        {address && <div className="channel-item"><span className="channel-icon"><Icon kind="pin"/></span><span><b>{branches[0]?.nombre || 'Casa Matriz'}</b><small>{address}</small><em>{city}</em></span></div>}
      </div><h3 className="social-heading">Redes sociales</h3><div className="contact-socials">{social.length ? social.map((item) => <a href={item.url} key={item.nombre} target="_blank" rel="noreferrer"><span className="social-network-icon" aria-hidden="true">↗</span>{item.nombre}</a>) : <span>Redes sociales por confirmar</span>}</div></div>
      <div className="message-card" id="mensaje"><div className="message-card-line"/><h2>Envíanos un mensaje</h2><p>Completa el formulario y te contactaremos pronto.</p><ContactForm/></div></div></section>
    </main>
    <PublicFooter business={business}/>
  </>;
}
function ContactPageLoading() {
  return <main className="contact-page-loading" aria-label="Cargando información de contacto"><div/><div/><div/></main>;
}

export default function ContactPage() {
  return <Suspense fallback={<ContactPageLoading/>}><ContactPageContent/></Suspense>;
}
