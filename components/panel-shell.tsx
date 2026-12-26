'use client';

import {useRef, useEffect} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import type { PanelModule, PanelUser } from '@/lib/panel-auth';
import { logoutAction } from '@/app/panel/actions';

export type PanelIconName = 'dashboard' | 'product' | 'category' | 'brand' | 'promotion' | 'banner' | 'branch' | 'info' | 'users' | 'logout' | 'search' | 'chevron' | 'activity' | 'sparkle';

export function PanelIcon({ name }: { name: PanelIconName }) {
  const shapes: Record<PanelIconName, React.ReactNode> = {
    dashboard: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
    product: <><path d="m12 3 8.5 4.7v8.6L12 21l-8.5-4.7V7.7L12 3Z"/><path d="m3.8 7.8 8.2 4.6 8.2-4.6M12 12.4V21"/></>,
    category: <><rect x="3.5" y="4" width="7" height="6" rx="1"/><rect x="13.5" y="4" width="7" height="6" rx="1"/><rect x="3.5" y="14" width="7" height="6" rx="1"/><rect x="13.5" y="14" width="7" height="6" rx="1"/></>,
    brand: <><path d="M20.5 13.5 13 21l-9.5-9.5V4h7.5l9.5 9.5Z"/><circle cx="8" cy="8" r="1.2"/></>,
    promotion: <><path d="M20.5 13.5 13 21l-9.5-9.5V4h7.5l9.5 9.5Z"/><path d="m8 16 8-8"/><circle cx="9" cy="9" r=".8"/><circle cx="15" cy="15" r=".8"/></>,
    banner: <><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 3 3 3-4 5 6"/></>,
    branch: <><path d="M3 10.5 12 4l9 6.5"/><path d="M5 9.5V20h14V9.5M9 20v-6h6v6"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></>,
    users: <><path d="M16 21v-1.8a4.2 4.2 0 0 0-4.2-4.2H7.2A4.2 4.2 0 0 0 3 19.2V21"/><circle cx="9.5" cy="7.5" r="3.5"/><path d="M17 11a3.5 3.5 0 1 0-1-6.9M17 15h.8a4.2 4.2 0 0 1 4.2 4.2V21"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
    chevron: <path d="m7 10 5 5 5-5" />,
    activity: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    sparkle: <><path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>;
}

const groups: { title?: string; items: { title: string; href: string; permission?: PanelModule; icon: PanelIconName }[] }[] = [
  { items: [{ title: 'Dashboard', href: '/panel', icon: 'dashboard' }] },
  { title: 'Catálogo', items: [
    { title: 'Productos', href: '/panel/productos', permission: 'productos', icon: 'product' },
    { title: 'Categorías', href: '/panel/categorias', permission: 'categorias', icon: 'category' },
    { title: 'Marcas', href: '/panel/marcas', permission: 'marcas', icon: 'brand' },
  ] },
  { title: 'Contenido', items: [
    { title: 'Promociones', href: '/panel/promociones', permission: 'promociones', icon: 'promotion' },
    { title: 'Banners de portada', href: '/panel/banners', permission: 'banners', icon: 'banner' },
  ] },
  { title: 'Negocio', items: [
    { title: 'Sucursales', href: '/panel/sucursales', permission: 'sucursales', icon: 'branch' },
    { title: 'Información del\nnegocio', href: '/panel/informacion-negocio', permission: 'informacionNegocio', icon: 'info' },
  ] },
  { title: 'Administración', items: [{ title: 'Usuarios', href: '/panel/usuarios', permission: 'usuarios', icon: 'users' }] },
];

export function PanelShell({ user, children }: { user: PanelUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const account = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function close(event: PointerEvent) {
      if (account.current && !account.current.contains(event.target as Node)) account.current.open = false;
    }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  function closeAccount() {
    if (account.current) account.current.open = false;
  }
  return <div className="panel-shell">
    <aside className="panel-sidebar">
      <Link href="/panel" className="panel-brand panel-shell-brand" aria-label="El Mundo del Hogar"><Image src="/images/logo-horizontal-el-mundo-del-hogar-tipografia.png" alt="El Mundo del Hogar, el que mas barato vende" width={434} height={145} priority style={{ display: 'block', width: 'min(210px, 100%)', height: 'auto' }}/></Link>
      <nav aria-label="Navegación del panel">
        {groups.map((group, index) => {
          const items = group.items.filter((item) => !item.permission || user.permisos[item.permission]);
          if (!items.length) return null;
          return <section className="panel-nav-group" key={group.title || index}>{group.title && <h2>{group.title}</h2>}{items.map((item) => <Link key={item.href} href={item.href} className={`panel-nav-link ${pathname === item.href ? 'is-current' : ''}`} aria-current={pathname === item.href ? 'page' : undefined}><span className="panel-nav-icon"><PanelIcon name={item.icon}/></span>{item.permission === 'informacionNegocio' ? <div style={{ whiteSpace: 'pre', lineHeight: 1.35 }}>{item.title}</div> : item.title}</Link>)}</section>;
        })}
      </nav>
      <form action={logoutAction}><button className="panel-logout"><PanelIcon name="logout"/><span>Cerrar sesión</span></button></form>
    </aside>
    <div className="panel-main-column">
      <header className="panel-topbar"><label className="panel-global-search"><PanelIcon name="search"/><input type="search" placeholder="Buscar en el panel (productos, promociones, etc.)" aria-label="Buscar en el panel" /></label>
        <details ref={account} className="panel-account" onKeyDown={e=>{
          if(e.key==='Escape'){closeAccount();account.current?.querySelector('summary')?.focus()}
        }} onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))closeAccount()}}>
          <summary className="panel-user-chip" aria-label="Menú de mi cuenta"><span className="panel-user-avatar">{user.nombre.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span><span><b>{user.superAdmin ? 'Superadministrador' : user.rol === 'panel-admin' ? 'Administrador' : 'Editor'}</b><small>{user.nombre}</small></span><PanelIcon name="chevron"/></summary>
          <div className="panel-account-menu">
            <Link href="/panel/perfil" onClick={closeAccount}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>
              Cambiar contraseña
            </Link>
            <form action={logoutAction}><button><PanelIcon name="logout"/>Cerrar sesión</button></form>
          </div>
        </details>
      </header>
      <main className="panel-content">{children}</main>
    </div>
  </div>;
}
