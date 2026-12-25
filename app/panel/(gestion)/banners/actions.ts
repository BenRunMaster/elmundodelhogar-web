'use server';
import { revalidatePath } from 'next/cache';
import { getPanelUser } from '@/lib/panel-auth';
import { panelRequest } from '@/lib/panel-api';
import { safeLink, type Design } from '@/lib/banner';
const root = '/admin/banners';

async function authorize(id: string) {
  const user = await getPanelUser();
  if (!user) return 'Iniciá sesión en otra pestaña y volvé a intentarlo.';
  if (!user.permisos.banners || (id && !/^[a-z0-9]+$/i.test(id))) return 'Operación no permitida.';
}
async function finish(response: Response) {
  if (!response.ok)
    return String(
      (await response.json().catch(() => null))?.error?.message || 'No se pudo guardar el banner.',
    );
  revalidatePath('/panel/banners');
  revalidatePath('/');
  return '';
}

export async function changeBanner(id: string, action: 'activar' | 'desactivar' | 'eliminar') {
  const error = await authorize(id);
  if (error || !id || !['activar', 'desactivar', 'eliminar'].includes(action))
    return error || 'Solicitud inválida.';
  return finish(
    await panelRequest(
      root + '/' + id,
      action === 'eliminar'
        ? { method: 'DELETE' }
        : { method: 'PUT', body: JSON.stringify({ data: { activo: action === 'activar' } }) },
    ),
  );
}

export async function saveBanner(id: string, design: Design, form: FormData) {
  const error = await authorize(id);
  if (error) return error;
  const title = String(form.get('titulo') || '').trim();
  const href = design.buttons.length ? '' : String(form.get('enlaceDestino') || '').trim();
  if (title.length < 2 || title.length > 200) return 'Indicá un nombre de 2 a 200 caracteres.';
  if ((href && !safeLink(href)) || design.buttons.some((b) => !safeLink(b.href) || !b.label.trim()))
    return 'Completá los botones con un texto y un enlace válido. Usá https:// o una ruta como /productos.';
  const data: Record<string, unknown> = {
    titulo: title,
    descripcion: design.descriptionRuns?.map(run => run.text).join('') || null,
    diseno: design,
    enlaceDestino: href || null,
    ordenVisualizacion: Number(form.get('orden')),
    activo: form.has('activo'),
  };
  const files = new FormData();
  const keys = [];
  for (const key of ['imagen', 'imagenMovil']) {
    const file = form.get(key);
    if (file instanceof File && file.size) {
      if (file.size > 10485760 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
        return 'Usá JPG, PNG o WebP de hasta 10 MB por imagen.';
      files.append('files', file);
      keys.push(key);
    } else if (key === 'imagen' && (!id || form.has('quitarEscritorio'))) return 'Seleccioná una imagen para escritorio.';
    else if (key === 'imagenMovil' && form.has('quitarMovil')) data.imagenMovil = null;
  }
  if (keys.length) {
    const uploaded = await panelRequest(root + '/media', { method: 'POST', body: files });
    if (!uploaded.ok) return finish(uploaded);
    const media = await uploaded.json();
    if (media.length !== keys.length) return 'No se completó la carga de imágenes.';
    keys.forEach((key, i) => {
      data[key] = media[i].id;
    });
  }
  return finish(
    await panelRequest(root + (id ? '/' + id : ''), {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify({ data }),
    }),
  );
}
