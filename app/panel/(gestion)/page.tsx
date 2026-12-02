import Link from 'next/link';
import type { PanelModule } from '@/lib/panel-auth';
import { getPanelUser } from '@/lib/panel-auth';

export const instant = { unstable_disableDevValidation: true };

const shortcuts: { title: string; summary: string; href: string; permission: PanelModule; icon: string }[] = [
  { title: 'Productos', summary: 'Administrar catálogo', href: '/panel/productos', permission: 'productos', icon: '◇' },
  { title: 'Categorías', summary: 'Organizar productos', href: '/panel/categorias', permission: 'categorias', icon: '▱' },
  { title: 'Marcas', summary: 'Gestionar marcas', href: '/panel/marcas', permission: 'marcas', icon: '⌑' },
  { title: 'Promociones', summary: 'Crear y publicar ofertas', href: '/panel/promociones', permission: 'promociones', icon: '♢' },
  { title: 'Banners', summary: 'Gestionar portada', href: '/panel/banners', permission: 'banners', icon: '▧' },
  { title: 'Sucursales', summary: 'Administrar tiendas', href: '/panel/sucursales', permission: 'sucursales', icon: '⌂' },
];

export default async function PanelHomePage() {
  const user = await getPanelUser();
  const enabled = shortcuts.filter((item) => user?.permisos[item.permission]);
  return <div className="panel-dashboard"><div className="panel-page-heading"><span>INICIO</span><h1>¡Bienvenido, {user?.nombre.split(' ')[0]}!</h1><p>Gestioná el contenido de El Mundo del Hogar.</p></div>
    <section className="panel-dashboard-section"><h2>Accesos rápidos</h2><div className="panel-shortcut-grid">{enabled.map((item) => <Link className="panel-shortcut" href={item.href} key={item.href}><span className="panel-shortcut-icon" aria-hidden="true">{item.icon}</span><b>{item.title}</b><small>{item.summary}</small><span className="panel-shortcut-arrow" aria-hidden="true">→</span></Link>)}</div></section>
    <section className="panel-dashboard-note"><span aria-hidden="true">✦</span><div><h2>Tu panel está listo</h2><p>Los módulos que ves en el menú dependen de los permisos asignados a tu cuenta. El resumen y la actividad reciente se conectarán con la API en la siguiente etapa.</p></div></section>
  </div>;
}
