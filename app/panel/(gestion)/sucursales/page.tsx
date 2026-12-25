import Image from 'next/image';
import Link from 'next/link';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import { imageUrl, type Branch } from '@/lib/strapi';
import { PanelFeedback } from '@/components/panel-feedback';
import { BranchActions } from './row';
import './branches.css';

type Row = Branch & { documentId: string; activo: boolean };
async function readRows(status: string, q = '') {
  const rows: Row[] = [];
  for (let page = 1; ; page++) {
    const params = new URLSearchParams({ status, page: String(page), pageSize: '100' });
    if (q) params.set('q', q);

    const response = await panelRequest('/admin/sucursales?' + params);
    if (!response.ok) throw new Error('No se pudieron cargar las sucursales.');
    const result = await response.json();
    rows.push(...result.data);
    if (page >= result.meta.pagination.pageCount) return rows;
  }
}

export default async function Branches({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePanelModule('sucursales');
  const query = await searchParams;
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const activo = query.activo === 'true' || query.activo === 'false' ? query.activo : '';
  const [drafts, live] = await Promise.all([readRows('draft', q), readRows('published')]);
  const published = new Map(live.map((r) => [r.documentId, r.activo]));
  const rows = drafts.filter((r) => !activo || String(!!published.get(r.documentId)) === activo);
  rows.sort(
    (a, b) => (a.orden ?? 0) - (b.orden ?? 0) || (a.nombre || '').localeCompare(b.nombre || '', 'es'),
  );
  const pages = Math.max(1, Math.ceil(rows.length / 10));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(query.page) || 1)));
  const href = (p: number) => '?' + new URLSearchParams({ q, activo, page: String(p) });
  return (
    <div className="panel-catalog-page branch-admin">
      <PanelFeedback
        key={String(query.evento)}
        show={query.resultado === 'guardado'}
        title="Sucursal guardada y activa"
      />
      <div className="panel-page-heading panel-catalog-heading">
        <div>
          <span>NEGOCIO</span>
          <h1>Sucursales</h1>
          <p>Administrá las tiendas y sus datos de contacto.</p>
        </div>
        <Link className="panel-catalog-primary" href="/panel/sucursales/nuevo">
          ＋ Nueva sucursal
        </Link>
      </div>
      <form className="panel-category-filters" action="/panel/sucursales">
        <label className="panel-category-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            name="q"
            type="search"
            maxLength={100}
            defaultValue={q}
            aria-label="Buscar sucursales"
            placeholder="Nombre, ciudad o dirección"
          />
          <button>Buscar</button>
        </label>
        <label className="panel-category-status-filter">
          <span>Estado</span>
          <select name="activo" defaultValue={activo}>
            <option value="">Todas</option>
            <option value="true">Activas</option>
            <option value="false">Inactivas</option>
          </select>
        </label>
      </form>
      <div className="panel-category-table-wrap">
        <table className="panel-category-table">
          <thead>
            <tr>
              <th>Sucursal</th>
              <th>Dirección</th>
              <th>Teléfono</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice((page - 1) * 10, page * 10).map((row) => {
              const src = imageUrl(row.imagen);
              const visible = published.get(row.documentId);
              return (
                <tr key={row.documentId}>
                  <td>
                    <div className="panel-category-name">
                      {src && <Image unoptimized src={src} alt="" width={48} height={48} />}
                      <div>
                        <strong>{row.nombre}</strong>
                        <small>{row.ciudad}</small>
                      </div>
                    </div>
                  </td>
                  <td className="panel-category-description">{row.direccion}</td>
                  <td>{row.telefono}</td>
                  <td>
                    <span className={'panel-category-state ' + (visible ? 'is-active' : 'is-inactive')}>
                      {visible ? 'Activa' : 'Inactiva'}
                    </span>
                  </td>
                  <td>
                    <BranchActions id={row.documentId} name={row.nombre || ''} active={!!visible} />
                  </td>
                </tr>
              );
            })}
            {!rows.length && (
              <tr>
                <td colSpan={5} className="panel-catalog-empty">
                  No se encontraron sucursales. <Link href="/panel/sucursales">Ver todas</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="panel-catalog-pagination">
          <span>Total de sucursales · {rows.length}</span>
          {page > 1 && <Link href={href(page - 1)}>Anterior</Link>}
          {page < pages && <Link href={href(page + 1)}>Siguiente</Link>}
        </div>
      </div>
    </div>
  );
}
