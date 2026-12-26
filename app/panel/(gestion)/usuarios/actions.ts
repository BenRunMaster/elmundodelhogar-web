'use server';
import { revalidatePath } from 'next/cache';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';

export async function manageUser(
  action: 'guardar' | 'reenviar' | 'activar' | 'desactivar' | 'eliminar',
  id: number | null,
  form?: FormData,
) {
  const actor = await requirePanelModule('usuarios');
  if (actor.rol !== 'panel-admin') return 'Solo un administrador puede gestionar cuentas.';
  if (id !== null && (!Number.isSafeInteger(id) || id < 1)) return 'Usuario no válido.';
  if (!id && action !== 'guardar') return 'Seleccioná una cuenta.';
  let data;
  if (action === 'guardar' && form) {
    const rol = form.get('rol');
    const permisos = Object.fromEntries(form.getAll('permisos').map((key) => [String(key), true]));
    data = {
      nombre: form.get('nombre'),
      ...(!id ? { correo: form.get('correo') } : {}),
      ...(actor.id === id ? {} : { rol, permisos: rol === 'panel-editor' ? permisos : {} }),
    };
  } else if (action === 'activar' || action === 'desactivar') data = { activo: action === 'activar' };
  else if (action === 'reenviar') data = { reenviar: true };
  else if (action !== 'eliminar') return 'Acción no válida.';
  const response = await panelRequest('/admin/usuarios' + (id ? '/' + id : ''), {
    method: action === 'eliminar' ? 'DELETE' : id ? 'PUT' : 'POST',
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    const result = await response.json().catch(() => null);
    return response.status < 500 && result?.error?.message
      ? String(result.error.message)
      : 'No se pudo completar la operación.';
  }
  revalidatePath('/panel', 'layout');
  return '';
}

export async function transferControl(id: number, correo: string) {
  const actor = await requirePanelModule('usuarios');
  if (
    !actor.superAdmin ||
    !Number.isSafeInteger(id) ||
    id < 1 ||
    id === actor.id ||
    typeof correo !== 'string'
  )
    return 'No se puede realizar la transferencia.';
  const response = await panelRequest('/admin/usuarios/' + id + '/transferir', {
    method: 'POST',
    body: JSON.stringify({ correo }),
  });
  if (!response.ok)
    return 'No se pudo transferir el control. Verificá el correo y el estado de ambas cuentas.';
  revalidatePath('/panel', 'layout');
  return '';
}
