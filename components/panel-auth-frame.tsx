import Link from 'next/link';

export function PanelAuthFrame({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <main className="panel-auth-page"><section className="panel-auth-card">
    <aside className="panel-auth-aside"><Link href="/" className="panel-brand panel-auth-brand"><span className="panel-brand-mark">⌂</span><span><b>El Mundo<br/>del Hogar</b><small>Panel de gestión</small></span></Link><p>Gestioná fácilmente el contenido del sitio web.</p><div className="panel-auth-art"><span aria-hidden="true">⌂</span><small>Administración del catálogo y la tienda</small></div></aside>
    <section className="panel-auth-content"><div className="panel-auth-heading"><span>ACCESO ADMINISTRATIVO</span><h1>{title}</h1><p>{description}</p></div>{children}</section>
  </section></main>;
}
