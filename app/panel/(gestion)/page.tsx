import Link from 'next/link';
import { connection } from 'next/server';
import { PanelIcon, type PanelIconName } from '@/components/panel-shell';
import { getPanelUser, type PanelModule } from '@/lib/panel-auth';
import { panelRequest } from '@/lib/panel-api';

export const instant = { unstable_disableDevValidation: true };

type Shortcut = { title: string; summary: string; href: string; permission: PanelModule; icon: PanelIconName };
const shortcuts: Shortcut[] = [
  { title: 'Productos', summary: 'Administrar catálogo', href: '/panel/productos', permission: 'productos', icon: 'product' },
  { title: 'Categorías', summary: 'Organizar productos', href: '/panel/categorias', permission: 'categorias', icon: 'category' },
  { title: 'Marcas', summary: 'Gestionar marcas', href: '/panel/marcas', permission: 'marcas', icon: 'brand' },
  { title: 'Promociones', summary: 'Crear y publicar ofertas', href: '/panel/promociones', permission: 'promociones', icon: 'promotion' },
  { title: 'Banners', summary: 'Gestionar portada', href: '/panel/banners', permission: 'banners', icon: 'banner' },
  { title: 'Sucursales', summary: 'Administrar tiendas', href: '/panel/sucursales', permission: 'sucursales', icon: 'branch' },
];

type Summary = Partial<Record<'productos' | 'categorias' | 'marcas' | 'banners', number>>;
type Activity = { id: number; accion: string; modulo: string; resumen: string; createdAt: string };
const stats: { key: keyof Summary; title: string; icon: PanelIconName; permission: PanelModule }[] = [
  { key: 'productos', title: 'Productos', icon: 'product', permission: 'productos' },
  { key: 'categorias', title: 'Categorías', icon: 'category', permission: 'categorias' },
  { key: 'marcas', title: 'Marcas', icon: 'brand', permission: 'marcas' },
  { key: 'banners', title: 'Banners activos', icon: 'banner', permission: 'banners' },
];

const activityIcons: Record<string, PanelIconName> = {
  productos: 'product', categorias: 'category', marcas: 'brand', promociones: 'promotion',
  banners: 'banner', sucursales: 'branch', informacionNegocio: 'info', usuarios: 'users',
};

function relativeTime(value: string) {
  const minutes = Math.round((new Date(value).getTime() - Date.now()) / 60_000);
  const formatter = new Intl.RelativeTimeFormat('es-SV', { numeric: 'auto' });
  if (Math.abs(minutes) < 60) return formatter.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, 'hour');
  return formatter.format(Math.round(hours / 24), 'day');
}

async function getDashboardData() {
  const result: { summary: Summary; activity: Activity[] } = { summary: {}, activity: [] };
  try {
    const [summaryResponse, activityResponse] = await Promise.all([
      panelRequest('/admin/dashboard/resumen'),
      panelRequest('/admin/dashboard/actividad?page=1&pageSize=5'),
    ]);
    if (summaryResponse.ok) {
      const payload = await summaryResponse.json();
      result.summary = payload?.data ?? {};
    }
    if (activityResponse.ok) {
      const payload = await activityResponse.json();
      result.activity = Array.isArray(payload?.data) ? payload.data : [];
    }
  } catch {
    // El panel sigue siendo útil si el resumen no está disponible temporalmente.
  }
  return result;
}

export default async function PanelHomePage() {
  await connection();
  const user = await getPanelUser();
  const { summary, activity } = await getDashboardData();
  const enabled = shortcuts.filter((item) => user?.permisos[item.permission]);
  const visibleStats = stats.filter((item) => user?.permisos[item.permission]);

  return <div className="panel-dashboard">
    <div className="panel-page-heading">
      <span>INICIO</span>
      <h1>¡Bienvenido, {user?.nombre.split(' ')[0]}!</h1>
      <p>Gestioná el contenido de El Mundo del Hogar.</p>
    </div>

    <section className="panel-dashboard-section" aria-labelledby="panel-shortcuts-title">
      <h2 id="panel-shortcuts-title">Accesos rápidos</h2>
      <div className="panel-shortcut-grid">
        {enabled.map((item) => <Link className="panel-shortcut" href={item.href} key={item.href}>
          <span className="panel-shortcut-icon" aria-hidden="true"><PanelIcon name={item.icon}/></span>
          <b>{item.title}</b>
          <small>{item.summary}</small>
          <span className="panel-shortcut-arrow" aria-hidden="true">→</span>
        </Link>)}
      </div>
    </section>

    <div className="panel-dashboard-columns">
      <div className="panel-dashboard-main">
        <section className="panel-dashboard-card" aria-labelledby="panel-summary-title">
          <h2 id="panel-summary-title">Resumen del contenido</h2>
          <div className="panel-stats-grid">
            {visibleStats.map((item) => <article className="panel-stat-card" key={item.key}>
              <span className="panel-stat-icon" aria-hidden="true"><PanelIcon name={item.icon}/></span>
              <strong>{summary[item.key] ?? '—'}</strong>
              <small>{item.title}</small>
            </article>)}
            {!visibleStats.length && <p className="panel-dashboard-empty">No hay módulos de resumen asignados a tu cuenta.</p>}
          </div>
        </section>

        <section className="panel-dashboard-card panel-activity-card" aria-labelledby="panel-activity-title">
          <h2 id="panel-activity-title"><PanelIcon name="activity"/>Actividad reciente</h2>
          {activity.length ? <ul className="panel-activity-list">
            {activity.map((item) => <li key={item.id}>
              <span className="panel-activity-icon" aria-hidden="true"><PanelIcon name={activityIcons[item.modulo] ?? 'sparkle'}/></span>
              <p>{item.resumen}</p>
              <time dateTime={item.createdAt}>{relativeTime(item.createdAt)}</time>
            </li>)}
          </ul> : <p className="panel-dashboard-empty">Todavía no hay actividad registrada.</p>}
        </section>
      </div>

      <aside className="panel-dashboard-aside">
        <div className="panel-dashboard-illustration" aria-hidden="true">
          <div className="panel-illustration-window">
            <div className="panel-illustration-bar"><i/><i/><i/></div>
            <div className="panel-illustration-body"><span/><span/><span/><b><PanelIcon name="banner"/></b></div>
          </div>
        </div>
        <h2>Mantené tu sitio actualizado</h2>
        <p>Creá productos, publicá promociones y actualizá los banners de portada para mostrar las mejores ofertas.</p>
      </aside>
    </div>
  </div>;
}
