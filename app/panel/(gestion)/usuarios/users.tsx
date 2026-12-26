'use client';
import { useRef, useState, useTransition } from 'react';
import Swal from 'sweetalert2';
import type { PanelUser } from '@/lib/panel-auth';
import { manageUser, transferControl } from './actions';
import { sections } from './sections';

export function UserActions({
  user,
  canTransfer = false,
  own = false,
}: {
  user?: PanelUser & { activo: boolean; pendiente: boolean; confirmado: boolean };
  own?: boolean;
  canTransfer?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const [admin, setAdmin] = useState(false);
  const [editing, setEditing] = useState(false);
  const id = user?.id ?? null;
  const title = user ? 'Editar usuario' : 'Nuevo usuario';
  function open() {
    setError('');
    setAdmin(user?.rol === 'panel-admin');
    setEditing(true);
    dialog.current?.showModal();
  }
  async function transfer() {
    if (!user || !canTransfer) return;
    if (menu.current) menu.current.open = false;
    const result = await Swal.fire({
      title: 'Transferir control del panel',
      text: `Tu cuenta pasará a ser administradora normal. El nuevo titular podrá deshabilitarla o eliminarla. Para confirmar, escribí ${user.correo}.`,
      input: 'email',
      inputLabel: 'Correo del nuevo superadministrador',
      inputValidator: (value) =>
        value.trim().toLowerCase() === user.correo.toLowerCase() ? null : 'El correo no coincide.',
      showCancelButton: true,
      confirmButtonText: 'Transferir control',
      cancelButtonText: 'Cancelar',
      focusCancel: true,
      icon: 'warning',
      customClass: { popup: 'panel-swal-popup' },
    });
    if (!result.isConfirmed) return;
    start(async () => {
      const error = await transferControl(user.id, result.value).catch(
        () => 'Verificá el estado de las cuentas antes de volver a intentarlo.',
      );
      await Swal.fire({
        title: error ? 'Revisá la transferencia' : 'Control transferido',
        text: error || user.correo,
        icon: error ? 'error' : 'success',
        customClass: { popup: 'panel-swal-popup' },
      });
    });
  }
  async function confirm(action: 'reenviar' | 'activar' | 'desactivar' | 'eliminar') {
    if (menu.current) menu.current.open = false;
    const label = {
      reenviar: 'Reenviar invitación',
      activar: user?.confirmado ? 'Activar' : 'Enviar invitación',
      desactivar: 'Deshabilitar',
      eliminar: 'Eliminar',
    }[action];
    const result = await Swal.fire({
      title: label,
      text:
        user?.correo +
        (action === 'reenviar'
          ? '. El enlace anterior dejará de funcionar.'
          : action === 'eliminar'
            ? '. La cuenta se eliminará de forma permanente.'
            : ''),
      icon: 'warning',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: label,
      confirmButtonColor: action === 'eliminar' ? '#bc3344' : '#176fd0',
      customClass: { popup: 'panel-swal-popup' },
    });
    if (result.isConfirmed) submit(action);
  }
  function submit(action: Parameters<typeof manageUser>[0], form?: FormData) {
    start(async () => {
      let message;
      try {
        message = await manageUser(action, id, form);
      } catch {
        message = 'No se pudo conectar con el servidor.';
      }
      if (message) {
        if (form) setError(message);
        else await Swal.fire({ title: 'No se pudo completar', text: message, icon: 'error' });
        return;
      }
      dialog.current?.close();
      await Swal.fire({
        icon: 'success',
        title: {
          guardar: user ? 'Usuario actualizado' : 'Invitación enviada',
          reenviar: 'Invitación reenviada',
          eliminar: 'Usuario eliminado',
          activar: user?.confirmado ? 'Usuario activado' : 'Invitación enviada',
          desactivar: 'Usuario deshabilitado',
        }[action],
        timer: 1450,
        showConfirmButton: false,
        customClass: { popup: 'panel-swal-popup' },
      });
    });
  }
  return (
    <div className="panel-category-actions">
      <button
        className={user ? 'panel-catalog-secondary' : 'panel-catalog-primary'}
        disabled={pending}
        onClick={open}
      >
        {user ? 'Editar' : '＋ Nuevo usuario'}
      </button>
      {user && !own && (
        <details
          ref={menu}
          name="user-actions"
          className="panel-product-more"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.open = false;
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') e.currentTarget.open = false;
          }}
        >
          <summary aria-label={'Más acciones de ' + user.nombre}>⋮</summary>
          <div className="panel-product-menu">
            {canTransfer && (
              <button disabled={pending} onClick={transfer}>
                Transferir control
              </button>
            )}
            {user.pendiente && (
              <button disabled={pending} onClick={() => confirm('reenviar')}>
                Reenviar invitación
              </button>
            )}
            <button
              disabled={pending}
              onClick={() => confirm(user.activo || user.pendiente ? 'desactivar' : 'activar')}
            >
              {user.activo || user.pendiente
                ? 'Deshabilitar'
                : user.confirmado
                  ? 'Activar'
                  : 'Enviar invitación'}
            </button>
            <button className="is-danger" disabled={pending} onClick={() => confirm('eliminar')}>
              Eliminar
            </button>
          </div>
        </details>
      )}
      <dialog
        ref={dialog}
        aria-label={title}
        className="user-dialog"
        onCancel={(e) => {
          if (pending) e.preventDefault();
        }}
        onClose={() => setEditing(false)}
      >
        {editing && (
          <form
            className="panel-category-editor-card panel-category-info-card"
            onSubmit={(e) => {
              e.preventDefault();
              submit('guardar', new FormData(e.currentTarget));
            }}
          >
            <h2>{title}</h2>
            <label>
              Nombre completo
              <input name="nombre" defaultValue={user?.nombre} maxLength={120} required autoComplete="off" />
            </label>
            <label>
              Correo electrónico
              <input
                type="email"
                name="correo"
                defaultValue={user?.correo}
                readOnly={!!user}
                required
                maxLength={254}
                autoComplete="off"
              />
            </label>
            {!user && (
              <p>Le enviaremos un enlace para crear su contraseña. La invitación vence en 24 horas.</p>
            )}
            <label className="panel-category-status-filter">
              Rol
              <select
                name="rol"
                disabled={own}
                value={admin ? 'panel-admin' : 'panel-editor'}
                onChange={(e) => setAdmin(e.target.value === 'panel-admin')}
              >
                <option value="panel-editor">Editor</option>
                <option value="panel-admin">Administrador</option>
              </select>
            </label>
            {admin && (
              <p>
                Puede gestionar todas las secciones y crear administradores y editores. La cuenta del
                superadministrador está protegida.
              </p>
            )}
            <fieldset disabled={admin} hidden={admin}>
              <legend>Secciones que puede gestionar</legend>
              <div className="user-checks">
                {sections.map(([key, name]) => (
                  <label key={key}>
                    <input
                      name="permisos"
                      type="checkbox"
                      value={key}
                      defaultChecked={user?.rol === 'panel-editor' && user.permisos[key]}
                    />
                    {name}
                  </label>
                ))}
              </div>
              <small>Solo los administradores pueden gestionar usuarios.</small>
            </fieldset>
            {error && <p role="alert">{error}</p>}
            <div className="panel-catalog-form-actions">
              <button
                type="button"
                className="panel-catalog-secondary"
                disabled={pending}
                onClick={() => dialog.current?.close()}
              >
                Cancelar
              </button>
              <button className="panel-catalog-primary" disabled={pending}>
                {pending ? 'Guardando…' : user ? 'Guardar cambios' : 'Enviar invitación'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
