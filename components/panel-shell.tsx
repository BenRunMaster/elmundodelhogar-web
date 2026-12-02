'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { PanelModule, PanelUser } from '@/lib/panel-auth';
import { logoutAction } from '@/app/panel/actions';

const groups: { title?: string; items: { title: string; href: string; permission?: PanelModule; icon: string }[] }[] = [
  { items: [{ title: 'Dashboard', href: '/panel', icon: '⌂' }] },
  { title: 'Catálogo', items: [
    { title: 'Productos', href: '/panel/productos', permission: 'productos', icon: '◇' },
    { title: 'Categorías', href: '/panel/categorias', permission: 'categorias', icon: '▱' },
    { title: 'Marcas', href: '/panel/marcas', permission: 'marcas', icon: '⌑' },
  ] },
  { title: 'Contenido', items: [
    { title: 'Promociones', href: '/panel/promociones', permission: 'promociones', icon: '♢' },
    { title: 'Banners de portada', href: '/panel/banners', permission: 'banners', icon: '▧' },
  ] },
  { title: 'Negocio', items: [
    { title: 'Sucursales', href: '/panel/sucursales', permission: 'sucursales', icon: '⌂' },
    { title: 'Información del negocio', href: '/panel/informacion-negocio', permission: 'informacionNegocio', icon: 'ⓘ' },
  ] },
  { title: 'Administración', items: [{ title: 'Usuarios', href: '/panel/usuarios', permission: 'usuarios', icon: '♙' }] },
];

export function PanelShell({ user, children }: { user: PanelUser; children: React.ReactNode }) {
  const pathname = usePathname();
  return <div className="panel-shell">
    <aside className="panel-sidebar">
      <Link href="/panel" className="panel-brand"><span className="panel-brand-mark">⌂</span><span><b>El Mundo<br/>del Hogar</b><small>Panel de gestión</small></span></Link>
      <nav aria-label="Navegación del panel">
        {groups.map((group, index) => {
          const items = group.items.filter((item) => !item.permission || user.permisos[item.permission]);
          if (!items.length) return null;
          return <section className="panel-nav-group" key={group.title || index}>{group.title && <h2>{group.title}</h2>}{items.map((item) => <Link key={item.href} href={item.href} className={`panel-nav-link ${pathname === item.href ? 'is-current' : ''}`} aria-current={pathname === item.href ? 'page' : undefined}><span aria-hidden="true">{item.icon}</span>{item.title}</Link>)}</section>;
        })}
      </nav>
      <form action={logoutAction}><button className="panel-logout">↪ <span>Cerrar sesión</span></button></form>
    </aside>
    <div className="panel-main-column">
      <header className="panel-topbar"><label className="panel-global-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Buscar en el panel (productos, promociones, etc.)" aria-label="Buscar en el panel" /></label><div className="panel-user-chip"><span className="panel-user-avatar">{user.nombre.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span><b>{user.rol === 'panel-admin' ? 'Administrador' : 'Editor'}</b><small>{user.nombre}</small></span><span aria-hidden="true">⌄</span></div></header>
      <main className="panel-content">{children}</main>
    </div>
  </div>;
}
