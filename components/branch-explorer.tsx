'use client';

import { useEffect, useState } from 'react';
import { BranchMapLottie } from '@/components/branch-lottie';

export type BranchExplorerItem = {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  hours: string;
  image: string | null;
  whatsappUrl: string | null;
  directionsUrl: string;
};

function PinIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>;
}

function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>;
}

function ClockIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>;
}

export default function BranchExplorer({ branches }: { branches: BranchExplorerItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = branches[activeIndex];

  useEffect(() => {
    if (paused || branches.length < 2) return;
    const timer = window.setInterval(() => setActiveIndex((index) => (index + 1) % branches.length), 6500);
    return () => window.clearInterval(timer);
  }, [branches.length, paused]);

  if (!active) return null;

  return <div className="branch-explorer" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
    <section className="branch-feature">
      <div className="branch-feature-visual">
        {active.image ? <img key={active.id} className="branch-feature-image" src={active.image} alt={`Fachada de ${active.name}`} /> : <div className="branch-feature-placeholder">El Mundo del Hogar</div>}
        <div className="branch-feature-shade" />
        {branches.length > 1 && <div className="branch-feature-progress" aria-label={`Sucursal ${activeIndex + 1} de ${branches.length}`}>
          {branches.map((branch, index) => <button key={branch.id} type="button" className={index === activeIndex ? 'is-active' : ''} aria-label={`Ver ${branch.name}`} aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)}><span /></button>)}
        </div>}
        {branches.length > 1 && <div className="branch-feature-controls"><button type="button" aria-label="Sucursal anterior" onClick={() => setActiveIndex((activeIndex - 1 + branches.length) % branches.length)}>‹</button><button type="button" aria-label="Sucursal siguiente" onClick={() => setActiveIndex((activeIndex + 1) % branches.length)}>›</button></div>}
      </div>
      <div className="branch-feature-details">
        <div className="branch-feature-eyebrow">VISITA NUESTRAS TIENDAS</div>
        <div className="branch-feature-title"><BranchMapLottie/><h2>{active.name}</h2></div>
        <p className="branch-feature-city">{active.city}</p>
        <div className="branch-feature-facts">
          <p><span className="branch-fact-icon"><PinIcon/></span><span><small>Dirección</small>{active.address}</span></p>
          {active.phone && <p><span className="branch-fact-icon branch-phone-icon">☎</span><span><small>Llámanos</small><a href={`tel:${active.phone.replace(/[^+\d]/g, '')}`}>{active.phone}</a></span></p>}
          {active.hours && <p><span className="branch-fact-icon"><ClockIcon/></span><span><small>Horario de atención</small>{active.hours}</span></p>}
        </div>
        <div className="branch-feature-actions">
          {active.whatsappUrl && <a className="branch-feature-whatsapp" href={active.whatsappUrl} target="_blank" rel="noreferrer"><WhatsAppIcon/> Consultar por WhatsApp</a>}
          <a className="branch-feature-directions" href={active.directionsUrl} target="_blank" rel="noreferrer"><PinIcon/> Cómo llegar</a>
        </div>
      </div>
    </section>

    {branches.length > 1 && <nav className="branch-selector-list" aria-label="Seleccionar sucursal">
      {branches.map((branch, index) => <button key={branch.id} type="button" className={`branch-selector ${index === activeIndex ? 'is-active' : ''}`} aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)}>
        {branch.image ? <img className="branch-selector-background" src={branch.image} alt="" loading="lazy"/> : <span className="branch-selector-background branch-selector-background-empty" aria-hidden="true"/>}
        <span className="branch-selector-overlay" aria-hidden="true"/>
        <span className="branch-selector-copy"><strong>{branch.city}</strong><em>{branch.name}</em><span className="branch-selector-rule"/><span className="branch-selector-address">{branch.address}</span>{branch.phone && <span className="branch-selector-phone">Tel. {branch.phone}</span>}</span>
      </button>)}
    </nav>}
  </div>;
}
