import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PublicFooter, PublicHeader } from '@/components/site-chrome';
import BranchExplorer, { type BranchExplorerItem } from '@/components/branch-explorer';
import { imageUrl, loadContactContent, whatsappUrl, type Branch } from '@/lib/strapi';

export const metadata: Metadata = {
  title: 'Sucursales | El Mundo del Hogar',
  description: 'Conoce nuestras sucursales en la zona oriental de El Salvador.',
};

function StoreIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18l-2-6H5l-2 6Z"/><path d="M5 10v10h14V10M9 20v-6h6v6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg>;
}

function WhatsAppIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 11.7a8.1 8.1 0 0 1-12 7.1L4 20l1.2-4A8.1 8.1 0 1 1 20.2 11.7Z"/><path d="M9 8.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4 0 .6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.7-.8c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.3.6-.1.5-.4 1-.8 1.3-.5.4-1.1.5-1.7.4-1-.2-2.3-.8-3.5-1.9-1.3-1.2-2.1-2.6-2.3-3.5-.2-.8 0-1.5.4-2.2.2-.3.4-.5.6-.6Z"/></svg>;
}

function directionsUrl(branch: Branch) {
  const destination = [branch.direccion, branch.ciudad, 'El Salvador'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

async function BranchesContent() {
  const { business, branches } = await loadContactContent();
  const businessPhone = business?.whatsapp || business?.telefono || branches[0]?.telefono;
  const whatsappLink = whatsappUrl(businessPhone);
  const locations = [...new Set(branches.map((branch) => branch.ciudad).filter(Boolean))];
  const explorerBranches: BranchExplorerItem[] = branches.map((branch, index) => {
    const phone = branch.telefono || businessPhone || '';
    const message = `Hola, quisiera consultar información de ${branch.nombre || `la sucursal ${index + 1}`}${branch.ciudad ? `, ${branch.ciudad}` : ''}.`;
    const baseWhatsApp = whatsappUrl(businessPhone || phone);
    return {
      id: branch.documentId || `${branch.nombre || 'sucursal'}-${index}`,
      name: branch.nombre || `Sucursal ${index + 1}`,
      city: branch.ciudad || 'El Salvador',
      address: branch.direccion || 'Dirección por confirmar',
      phone,
      hours: [branch.diasAtencion, branch.horaApertura && branch.horaCierre ? `${branch.horaApertura.slice(0, 5)} – ${branch.horaCierre.slice(0, 5)}` : ''].filter(Boolean).join(' · '),
      image: imageUrl(branch.imagen),
      whatsappUrl: baseWhatsApp ? `${baseWhatsApp}?text=${encodeURIComponent(message)}` : null,
      directionsUrl: directionsUrl(branch),
    };
  });

  return <>
    <PublicHeader business={business} active="sucursales"/>
    <main className="branches-page">
      <section className="branches-hero"><div className="branches-hero-inner"><span className="branches-kicker"><i/> ENCUENTRA TU TIENDA</span><h1>NUESTRAS<br/><em>SUCURSALES</em></h1><p>Visítanos en cualquiera de nuestras tiendas de la zona oriental.</p></div></section>
      <section className="branches-content"><div className="branches-layout">
        {explorerBranches.length ? <BranchExplorer branches={explorerBranches}/> : <div className="no-branches"><StoreIcon/><h2>Pronto compartiremos nuestras sucursales</h2><p>La información se mostrará aquí cuando esté publicada en el catálogo.</p>{whatsappLink && <a className="branch-whatsapp" href={whatsappLink} target="_blank" rel="noreferrer"><WhatsAppIcon/> Consultar por WhatsApp</a>}</div>}
      </div></section>
    </main>
    <PublicFooter business={business}/>
  </>;
}

function BranchesLoading() { return <main className="branches-loading"><div/><div/></main>; }

export default function BranchesPage() { return <Suspense fallback={<BranchesLoading/>}><BranchesContent/></Suspense>; }
