import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import { loadContactContent, whatsappUrl, type Branch } from '@/lib/strapi';

export const metadata: Metadata = {
  title: 'Sucursales | El Mundo del Hogar',
  description: 'Encuentra las sucursales de El Mundo del Hogar, consulta horarios y solicita cómo llegar.',
};

function PinIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>; }
function StoreIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18l-2-6H5l-2 6Z"/><path d="M5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg>; }
function WhatsAppIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>; }
function ClockIcon() { return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>; }
function Kicker() { return <div className="branches-kicker"><span>03</span><i/></div>; }
function directionsUrl(branch: Branch) {
  const lat = Number(branch.latitud);
  const lng = Number(branch.longitud);
  const destination = Number.isFinite(lat) && Number.isFinite(lng) ? `${lat},${lng}` : branch.direccion || `${branch.nombre}, ${branch.ciudad}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
function BranchMap({ branches }: { branches: Branch[] }) {
  const points = branches.flatMap((branch, index) => {
    const lat = Number(branch.latitud);
    const lng = Number(branch.longitud);
    return Number.isFinite(lat) && Number.isFinite(lng) ? [{ branch, index, lat, lng }] : [];
  });
  if (!points.length) return <div className="branches-map-empty"><span className="map-grid-lines"/><div className="map-empty-message"><PinIcon/><b>Mapa ilustrativo</b><span>Agrega las coordenadas de las sucursales en el panel para mostrarlas aquí.</span></div></div>;

  const minLat0 = Math.min(...points.map((p) => p.lat));
  const maxLat0 = Math.max(...points.map((p) => p.lat));
  const minLng0 = Math.min(...points.map((p) => p.lng));
  const maxLng0 = Math.max(...points.map((p) => p.lng));
  const latPadding = Math.max((maxLat0 - minLat0) * .2, .025);
  const lngPadding = Math.max((maxLng0 - minLng0) * .2, .035);
  const minLat = minLat0 - latPadding;
  const maxLat = maxLat0 + latPadding;
  const minLng = minLng0 - lngPadding;
  const maxLng = maxLng0 + lngPadding;
  const bbox = encodeURIComponent(`${minLng},${minLat},${maxLng},${maxLat}`);
  const mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik`;
  const mapFullUrl = `https://www.openstreetmap.org/?bbox=${bbox}&layer=mapnik`;
  const mercator = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const minY = mercator(minLat);
  const maxY = mercator(maxLat);
  return <div className="branches-map-frame"><iframe title="Mapa de sucursales de El Mundo del Hogar" src={mapUrl} loading="lazy" referrerPolicy="no-referrer"/><div className="branches-map-markers">{points.map(({ branch, index, lat, lng }) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxY - mercator(lat)) / (maxY - minY)) * 100;
    return <a key={branch.documentId || branch.nombre} className={`branch-map-pin ${index === 0 ? 'selected' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} href={`#sucursal-${index + 1}`} aria-label={`Ver ${branch.nombre} en la lista`}><span>{index + 1}</span><b>{branch.nombre}</b></a>;
  })}</div><a className="map-full-link" href={mapFullUrl} target="_blank" rel="noreferrer" aria-label="Abrir mapa completo">⛶</a><span className="map-attribution">Mapa de OpenStreetMap</span></div>;
}
function BranchCard({ branch, index, businessPhone }: { branch: Branch; index: number; businessPhone?: string }) {
  const phone = branch.telefono || businessPhone;
  const whatsApp = whatsappUrl(phone);
  const text = `Hola, quisiera consultar información de ${branch.nombre}${branch.ciudad ? `, ${branch.ciudad}` : ''}.`;
  const whatsAppLink = whatsApp ? `${whatsApp}?text=${encodeURIComponent(text)}` : null;
  return <article className={`branch-list-card ${index === 0 ? 'featured' : ''}`} id={`sucursal-${index + 1}`}>
    <div className="branch-store-placeholder" aria-hidden="true"><StoreIcon/><span>Foto de sucursal por agregar</span></div>
    <div className="branch-card-detail"><div className="branch-card-kicker"><span>{String(index + 1).padStart(2, '0')}</span><i/></div><h2>{branch.nombre}</h2><p className="branch-city">{[branch.ciudad].filter(Boolean).join(', ') || 'Ciudad por confirmar'}</p><p className="branch-address"><PinIcon/>{branch.direccion || 'Dirección por confirmar'}</p><p className="branch-schedule"><ClockIcon/>{branch.diasAtencion || 'Horario por confirmar'}{branch.horaApertura && branch.horaCierre ? ` · ${branch.horaApertura.slice(0, 5)}–${branch.horaCierre.slice(0, 5)}` : ''}</p><div className="branch-actions">{whatsAppLink && <a className="branch-whatsapp" href={whatsAppLink} target="_blank" rel="noreferrer"><WhatsAppIcon/> WhatsApp</a>}<a className="branch-directions" href={directionsUrl(branch)} target="_blank" rel="noreferrer"><PinIcon/> Cómo llegar</a></div></div>
  </article>;
}
async function BranchesContent() {
  const { business, branches } = await loadContactContent();
  const whatsapp = business?.whatsapp || business?.telefono || branches[0]?.telefono;
  const whatsappLink = whatsappUrl(whatsapp);
  const locations = [...new Set(branches.map((branch) => branch.ciudad).filter(Boolean))];
  return <>
    <PublicHeader business={business} active="sucursales"/>
    <main className="branches-page">
      <section className="branches-hero"><div className="branches-hero-inner"><Kicker/><h1>Nuestras sucursales</h1><p>Visítanos en cualquiera de nuestras tiendas de la zona oriental.</p><div className="branches-highlights"><span><StoreIcon/><b>{branches.length}</b> {branches.length === 1 ? 'sucursal' : 'sucursales'}</span><i/><span><PinIcon/><b>{locations.length || '—'}</b> {locations.length === 1 ? 'ubicación' : 'ciudades'}</span><i/>{whatsappLink && <a href={whatsappLink} target="_blank" rel="noreferrer"><WhatsAppIcon/><span>Un solo WhatsApp<br/>para todas: <b>{whatsapp}</b></span></a>}</div></div></section>
      <section className="branches-content"><div className="branches-layout"><div className="branches-map-column"><BranchMap branches={branches}/>{branches.length > 0 && <p className="map-caption">Selecciona una ubicación para consultar los detalles de cada sucursal.</p>}</div><div className="branches-list">{branches.length ? branches.map((branch, index) => <BranchCard key={branch.documentId || branch.nombre} branch={branch} index={index} businessPhone={business?.whatsapp || business?.telefono}/>) : <div className="no-branches"><StoreIcon/><h2>Pronto compartiremos nuestras sucursales</h2><p>La información se mostrará aquí cuando esté publicada en el catálogo.</p>{whatsappLink && <a className="branch-whatsapp" href={whatsappLink} target="_blank" rel="noreferrer"><WhatsAppIcon/> Consultar por WhatsApp</a>}</div>}</div></div></section>
    </main>
    <PublicFooter business={business}/>
  </>;
}
function BranchesLoading() { return <main className="branches-loading"><div/><div/></main>; }
export default function BranchesPage() { return <Suspense fallback={<BranchesLoading/>}><BranchesContent/></Suspense>; }