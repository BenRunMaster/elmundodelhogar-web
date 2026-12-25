'use server';

import { isGoogleMapsUrl } from '@/lib/google-maps';
import { revalidatePath } from 'next/cache';
import { panelRequest, requirePanelModule } from '@/lib/panel-api';
import { getPanelUser } from '@/lib/panel-auth';

const base = '/admin/sucursales';
const panel = '/panel/sucursales';

function refresh() {
  for (const path of [panel, '/sucursales', '/contacto', '/']) revalidatePath(path);
}

async function errorText(response: Response) {
  const body = await response.json().catch(() => null);
  return String(body?.error?.message || 'No se pudo completar la operación. Intentá de nuevo.');
}

export async function changeBranch(id: string, action: 'activar' | 'desactivar' | 'eliminar') {
  await requirePanelModule('sucursales');
  if (!/^[a-z0-9]+$/i.test(id) || !['activar', 'desactivar', 'eliminar'].includes(action))
    return 'Solicitud inválida.';
  const remove = action === 'eliminar';
  const res = await panelRequest(
    base + '/' + id,
    remove
      ? { method: 'DELETE' }
      : {
          method: 'PUT',
          body: JSON.stringify({ data: { activo: action === 'activar' } }),
        },
  );
  if (!res.ok) return errorText(res);
  refresh();
  return '';
}

export async function saveBranch(id: string, form: FormData) {
  const user = await getPanelUser({ reportFailures: true });
  if (!user) return { loginRequired: true };
  if (!user.permisos.sucursales) return 'No tenés permiso para modificar sucursales.';
  if (id && !/^[a-z0-9]+$/i.test(id)) return 'Identificador inválido.';
  const value = (key: string) => String(form.get(key) ?? '').trim();
  const googleMapsUrl = value('googleMapsUrl') || null;
  if (googleMapsUrl && !isGoogleMapsUrl(googleMapsUrl))
    return 'Ingresá un enlace válido de Google Maps con https://.';
  const data: Record<string, unknown> = {
    nombre: value('nombre'),
    ciudad: value('ciudad'),
    direccion: value('direccion'),
    telefono: value('telefono'),
    activo: true,
    googleMapsUrl,
  };
  const photo = form.get('imagen');
  if (photo instanceof File && photo.size) {
    if (photo.size > 10485760 || !['image/jpeg', 'image/png', 'image/webp'].includes(photo.type))
      return 'Elegí una foto JPG, PNG o WebP de hasta 10 MB.';
    const files = new FormData();
    files.append('files', photo);
    const upload = await panelRequest(base + '/media', { method: 'POST', body: files });
    if (upload.status === 401) return { loginRequired: true };
    if (!upload.ok) return errorText(upload);
    const [media] = await upload.json();
    if (!media?.id) return 'No se pudo cargar la fotografía.';
    data.imagen = media.id;
  } else if (form.has('quitar')) data.imagen = null;
  const response = await panelRequest(id ? base + '/' + id : base, {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify({ data }),
  });
  if (response.status === 401) return { loginRequired: true };
  if (!response.ok) return errorText(response);
  refresh();
  return { savedUrl: panel + '?resultado=guardado&evento=' + Date.now() };
}
