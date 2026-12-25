import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import ContactForm from '@/components/contact-form';
import BranchCarousel from '@/components/branch-carousel';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { imageUrl, loadContactContent, whatsappUrl } from '@/lib/strapi';
import { DEFAULT_SITE_CONTACT, visibleNetworks } from '@/lib/site-contact';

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
async function ContactPageContent() {
  const { business, branches } = await loadContactContent();
  const whatsapp = business?.whatsapp || DEFAULT_SITE_CONTACT.whatsapp;
  const waLink = whatsappUrl(whatsapp);
  const phone = business?.telefono || DEFAULT_SITE_CONTACT.phone;
  const address = business?.direccion || DEFAULT_SITE_CONTACT.address;
  const city = business?.ciudad || DEFAULT_SITE_CONTACT.city;
  const social = visibleNetworks(business?.redesSociales);
  const values = business?.valores?.length === 4 ? business.valores : DEFAULT_SITE_CONTACT.valores;
  const icons = ['star', 'truck', 'heart', 'shield'] as const;
  const carouselItems = branches.map((branch) => ({ name: branch.nombre || 'Sucursal', city: branch.ciudad || 'El Salvador', image: imageUrl(branch.imagen) }));
  return <>
    <PublicHeader business={business} active="contacto"/>
    <main className="contact-page">
      <section className="contact-hero"><div className="contact-hero-inner"><div className="contact-hero-copy"><h1>Contáctanos</h1><Kicker number="01">TU PRÓXIMO GRAN CAMBIO EMPIEZA AQUÍ.</Kicker><p>{business?.descripcion || DEFAULT_SITE_CONTACT.descripcion}</p><div className="contact-hero-actions">{waLink && <a className="contact-wa-button" href={waLink} target="_blank" rel="noreferrer"><Icon kind="whatsapp"/> Escribir por WhatsApp</a>}<a className="contact-light-button" href="/sucursales"><Icon kind="pin"/> Ver sucursales</a></div></div><WhatsAppChatPreview businessName={business?.nombre || 'El Mundo del Hogar'}/></div></section>
      <section className="contact-about"><div className="contact-about-inner"><div className="branch-collage"><BranchCarousel items={carouselItems}/></div><div className="about-copy"><Kicker number="02">CONÓCENOS</Kicker><h2>Sobre nosotros</h2><p className="about-lead">{business?.textoPrincipal || DEFAULT_SITE_CONTACT.textoPrincipal}</p><p>{business?.textoSecundario || DEFAULT_SITE_CONTACT.textoSecundario}</p></div></div></section>
      <section className="values-section"><div className="container"><Kicker number="03">NUESTRO VALOR</Kicker><h2>Lo que nos hace diferentes</h2><p className="values-intro">Trabajamos cada día para brindarte una mejor experiencia de compra.</p><div className="value-grid">{values.map((item,index) => <article key={icons[index]}><div className="value-icon"><Icon kind={icons[index]}/></div><h3>{item.titulo}</h3><p>{item.descripcion}</p></article>)}</div></div></section>
      <section className="contact-details" id="canales"><div className="contact-details-inner"><div className="channels-column"><Kicker number="04">CONTÁCTANOS</Kicker><h2>Nuestros canales de atención</h2><p className="channels-intro">Elige la forma que prefieras para comunicarte con nosotros.</p><div className="channel-list">
        {waLink ? <a className="channel-item" href={waLink} target="_blank" rel="noreferrer"><span className="channel-icon green"><Icon kind="whatsapp"/></span><span><b>WhatsApp</b><small>{whatsapp}</small><em>La forma más rápida de consultar</em></span></a> : <div className="channel-item"><span className="channel-icon green"><Icon kind="whatsapp"/></span><span><b>WhatsApp</b><small>Información por confirmar</small></span></div>}
        {phone ? <a className="channel-item" href={`tel:${phone.replace(/[^+\d]/g, '')}`}><span className="channel-icon"><Icon kind="phone"/></span><span><b>Teléfono</b><small>{phone}</small></span></a> : <div className="channel-item"><span className="channel-icon"><Icon kind="phone"/></span><span><b>Teléfono</b><small>Información por confirmar</small></span></div>}
        <a className="channel-item" href={`mailto:${business?.correoContacto || DEFAULT_SITE_CONTACT.email}`}><span className="channel-icon"><Icon kind="mail"/></span><span><b>Correo electrónico</b><small>{business?.correoContacto || DEFAULT_SITE_CONTACT.email}</small><em>Escríbenos cuando lo necesites</em></span></a>
        {address && <div className="channel-item"><span className="channel-icon"><Icon kind="pin"/></span><span><b>Casa Matriz</b><small>{address}</small><em>{city}</em></span></div>}
      </div><h3 className="social-heading">Redes sociales</h3><div className="contact-socials">{social.length ? social.map((item) => <a href={item.url} key={item.url} target="_blank" rel="noreferrer"><span className="social-network-icon" aria-hidden="true">↗</span>{item.nombre}</a>) : <span>Redes sociales por confirmar</span>}</div></div>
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
