import Link from 'next/link';
import Image from 'next/image';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import { imageUrl, type Banner } from '@/lib/strapi';
import { PanelFeedback } from '@/components/panel-feedback';
import { RowActions } from './row';
import './banners.css';

export default async function Banners({ searchParams }: { searchParams: Promise<{ guardado?: string }> }) {
  await requirePanelModule('banners');
  const { guardado } = await searchParams;
  const rows: Banner[] = [];
  for (let page = 1; ; page++) {
    const res = await panelRequest(
      '/admin/banners?status=draft&sort=ordenVisualizacion:asc&pageSize=100&page=' + page,
    );
    if (!res.ok) throw Error('No se pudieron cargar los banners.');
    const result = await res.json();
    rows.push(...result.data);
    if (page >= result.meta.pagination.pageCount) break;
  }
  rows.sort(
    (a, b) => a.ordenVisualizacion - b.ordenVisualizacion || a.documentId.localeCompare(b.documentId),
  );
  const active = rows.filter((row) => row.activo);
  return (
    <div className="panel-catalog-page banners-admin">
      <PanelFeedback key={guardado} show={!!guardado} title="Banner guardado" />
      <div className="panel-page-heading panel-catalog-heading">
        <div>
          <span>CATÁLOGO</span>
          <h1>Banners de portada</h1>
          <p>Las imágenes activas rotan cada 7 segundos, de menor a mayor orden.</p>
        </div>
        <div className="bn-tools">
          <Link className="panel-catalog-secondary" href="/" target="_blank">
            Ver inicio ↗
          </Link>
          <Link href="/panel/banners/nuevo" className="panel-catalog-primary">
            ＋ Nuevo banner
          </Link>
        </div>
      </div>
      <div className="panel-category-table-wrap">
        <table className="panel-category-table">
          <thead>
            <tr>
              {['Orden', 'Banner', 'Versión móvil', 'Contenido', 'Estado', 'Acciones'].map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const src = imageUrl(row.imagen);
              const design = row.diseno;
              const content = [
                (!design || row.descripcion || design.runs.length > 0) && 'Texto',
                design?.buttons.length ? 'Botones' : row.enlaceDestino ? 'Enlace' : '',
              ]
                .filter(Boolean)
                .join(' · ');
              return (
                <tr key={row.documentId}>
                  <td>{row.ordenVisualizacion}</td>
                  <td>
                    <div className="panel-category-name">
                      {src && <Image unoptimized src={src} alt="" width={108} height={44} />}
                      <strong>{row.titulo}</strong>
                    </div>
                  </td>
                  <td>{imageUrl(row.imagenMovil) ? 'Propia' : 'Automática'}</td>
                  <td>{content || 'Solo imagen'}</td>
                  <td>
                    <span className={'panel-category-state ' + (row.activo ? 'is-active' : 'is-inactive')}>
                      {row.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <RowActions id={row.documentId} active={row.activo} title={row.titulo} />
                  </td>
                </tr>
              );
            })}
            {!rows.length && (
              <tr>
                <td colSpan={6} className="panel-catalog-empty">
                  <b>Todavía no hay banners</b>
                  <span>Creá el primero con una imagen de escritorio y, si querés, otra para móvil.</span>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="panel-catalog-pagination">
          Activos: {active.length} · Total: {rows.length}
        </div>
      </div>
      {!active.length && (
        <p className="panel-catalog-hint">
          Sin banners activos, la portada se muestra sin carrusel.
        </p>
      )}
      {active.length > 20 && (
        <p className="panel-catalog-hint">La portada muestra los primeros 20 banners activos.</p>
      )}
    </div>
  );
}
