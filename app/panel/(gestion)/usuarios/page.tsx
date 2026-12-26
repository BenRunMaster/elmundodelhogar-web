import Link from 'next/link';
import { redirect } from 'next/navigation';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import type { PanelUser } from '@/lib/panel-auth';
import { sections } from './sections';
import { UserActions } from './users';
import './users.css';

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await requirePanelModule('usuarios');
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim().slice(0, 100) : '';
  const role = params.role === 'panel-editor' || params.role === 'panel-admin' ? params.role : '';
  const estado =
    params.estado === 'pendiente' || params.estado === 'activo' || params.estado === 'inactivo'
      ? params.estado
      : '';
  const page = Math.max(1, Math.min(1000000, Math.floor(Number(params.page) || 1)));
  const href = (n: number) => '?' + new URLSearchParams({ q, role, estado, page: String(n) });
  const result = await panelRequest('/admin/usuarios' + href(page));
  if (!result.ok) throw new Error('No se pudo cargar la lista de usuarios.');
  const { data, meta } = (await result.json()) as {
    data: (PanelUser & { activo: boolean; pendiente: boolean; confirmado: boolean })[];
    meta: { pagination: { total: number; pageCount: number } };
  };
  const { total, pageCount } = meta.pagination;
  if (page > Math.max(1, pageCount)) redirect('/panel/usuarios' + href(Math.max(1, pageCount)));
  return (
    <div className="panel-catalog-page users-admin">
      <div className="panel-page-heading panel-catalog-heading">
        <div>
          <span>ADMINISTRACIÓN</span>
          <h1>Usuarios</h1>
          <p>Administrá las cuentas y elegí qué secciones puede gestionar cada editor.</p>
          {actor.superAdmin && (
            <small>Para transferir el control, abrí el menú ⋮ de otro administrador activo.</small>
          )}
        </div>
        <UserActions />
      </div>
      <form className="panel-category-filters" action="/panel/usuarios">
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
            aria-label="Buscar usuarios"
            placeholder="Nombre o correo electrónico"
          />
          <button>Buscar</button>
        </label>
        <label className="panel-category-status-filter">
          Rol
          <select name="role" defaultValue={role}>
            <option value="">Todos</option>
            <option value="panel-admin">Administrador</option>
            <option value="panel-editor">Editor</option>
          </select>
        </label>
        <label className="panel-category-status-filter">
          Estado
          <select name="estado" defaultValue={estado}>
            <option value="">Todos</option>
            <option value="activo">Activo</option>
            <option value="pendiente">Invitación pendiente</option>
            <option value="inactivo">Deshabilitado</option>
          </select>
        </label>
      </form>
      <div className="panel-category-table-wrap">
        <table className="panel-category-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Secciones permitidas</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((user) => {
              const admin = user.rol === 'panel-admin';
              const own = user.id === actor.id;
              const allowed = sections.filter(([key]) => user.permisos[key]);
              return (
                <tr key={user.id}>
                  <td>
                    <b>
                      {user.nombre}
                      {own ? ' (vos)' : ''}
                    </b>
                    <small>{user.correo}</small>
                  </td>
                  <td>
                    {user.superAdmin ? (
                      <strong className="owner-badge">Superadministrador</strong>
                    ) : admin ? (
                      'Administrador'
                    ) : (
                      'Editor'
                    )}
                  </td>
                  <td>
                    <div className="user-tags">
                      {admin
                        ? 'Acceso completo'
                        : allowed.length
                          ? allowed.map(([key, name]) => <span key={key}>{name}</span>)
                          : 'Sin secciones asignadas'}
                    </div>
                  </td>
                  <td>
                    <span className={'panel-catalog-status ' + (user.activo ? 'is-active' : 'is-inactive')}>
                      {user.pendiente ? 'Invitación pendiente' : user.activo ? 'Activo' : 'Deshabilitado'}
                    </span>
                  </td>
                  <td>
                    {user.superAdmin && !own ? (
                      <span className="owner-lock">Cuenta protegida</span>
                    ) : (
                      <UserActions
                        user={user}
                        own={own}
                        canTransfer={actor.superAdmin && admin && !own && user.activo && user.confirmado}
                      />
                    )}
                  </td>
                </tr>
              );
            })}
            {!data.length && (
              <tr>
                <td colSpan={5} className="panel-catalog-empty">
                  No se encontraron usuarios. <Link href="/panel/usuarios">Ver todos</Link>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="panel-catalog-pagination">
          <span>Total de usuarios · {total}</span>
          {pageCount > 1 && (
            <div>
              {page > 1 && <Link href={href(page - 1)}>Anterior</Link>} Página {page} de {pageCount}{' '}
              {page < pageCount && <Link href={href(page + 1)}>Siguiente</Link>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
