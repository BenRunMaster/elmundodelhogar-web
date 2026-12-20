import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';

function AdminIllustration() {
  return <svg className="panel-auth-illustration" viewBox="0 0 360 220" fill="none" aria-hidden="true"><rect x="39" y="29" width="282" height="166" rx="15" stroke="currentColor" strokeWidth="4"/><path d="M40 66h280" stroke="currentColor" strokeWidth="4"/><circle cx="61" cy="48" r="4" fill="#63b4ff"/><circle cx="77" cy="48" r="4" fill="#51d3bd"/><circle cx="93" cy="48" r="4" fill="#9a8bff"/><rect x="60" y="87" width="63" height="87" rx="7" fill="#18283d" stroke="currentColor" strokeWidth="3"/><rect x="77" y="101" width="30" height="5" rx="2.5" fill="#63b4ff"/><rect x="77" y="116" width="30" height="4" rx="2" fill="#607794"/><rect x="77" y="129" width="24" height="4" rx="2" fill="#607794"/><rect x="77" y="142" width="28" height="4" rx="2" fill="#607794"/><rect x="137" y="87" width="77" height="39" rx="7" fill="#18283d" stroke="#344a67" strokeWidth="3"/><rect x="226" y="87" width="74" height="39" rx="7" fill="#18283d" stroke="#344a67" strokeWidth="3"/><rect x="137" y="139" width="163" height="35" rx="7" fill="#18283d" stroke="#344a67" strokeWidth="3"/><path d="m150 162 24-12 20 7 21-15 20 8 24-19 19 7" stroke="#62b5ff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><circle cx="278" cy="138" r="4" fill="#51d3bd"/></svg>;
}

export function PanelAuthFrame({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <main className="panel-auth-page"><section className="panel-auth-card">
    <aside className="panel-auth-aside"><Link href="/" className="panel-brand panel-auth-brand" aria-label="El Mundo del Hogar"><Image src="/images/logo-horizontal-el-mundo-del-hogar-tipografia.png" alt="El Mundo del Hogar, el que más barato vende" width={434} height={145} priority style={{ display: 'block', width: 'min(350px, 100%)', height: 'auto' }}/></Link><p>Gestion&aacute; f&aacute;cilmente el contenido del sitio web.</p><div className="panel-auth-art"><AdminIllustration/><small>Administraci&oacute;n del cat&aacute;logo y la tienda</small></div></aside>
    <section className="panel-auth-content"><div className="panel-auth-heading"><span>ACCESO ADMINISTRATIVO</span><h1>{title}</h1><p>{description}</p></div>{children}</section>
  </section></main>;
}
