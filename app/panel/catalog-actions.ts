'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { getApiUrl, PANEL_SESSION_COOKIE, type PanelModule } from '@/lib/panel-auth';
import { requirePanelModule } from '@/lib/panel-api';

type CatalogKind = 'productos' | 'categorias' | 'marcas';
const MODULE: Record<CatalogKind, PanelModule> = { productos: 'productos', categorias: 'categorias', marcas: 'marcas' };
const LABEL: Record<CatalogKind, string> = { productos: 'producto', categorias: 'categoría', marcas: 'marca' };

async function send(kind: CatalogKind, id: string, action: string, method = 'POST') {
  const user = await requirePanelModule(MODULE[kind]);
  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
  if (!token) redirect('/panel/login');
  const suffix = method === 'DELETE' ? '' : `/${action}`;
  const response = await fetch(`${getApiUrl()}/admin/${kind}/${encodeURIComponent(id)}${suffix}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`No se pudo ${action} el/la ${LABEL[kind]} (${response.status}).`);
  revalidatePath(`/panel/${kind}`);
  return user;
}

export async function publishAction(formData: FormData) {
  const kind = String(formData.get('kind')) as CatalogKind;
  const id = String(formData.get('id') || '');
  await send(kind, id, 'publicar');
}

export async function unpublishAction(formData: FormData) {
  const kind = String(formData.get('kind')) as CatalogKind;
  const id = String(formData.get('id') || '');
  await send(kind, id, 'despublicar');
}

export async function deleteCatalogAction(formData: FormData) {
  const kind = String(formData.get('kind')) as CatalogKind;
  const id = String(formData.get('id') || '');
  await send(kind, id, '', 'DELETE');
}

export async function saveCatalogAction(formData: FormData) {
  const kind = String(formData.get('kind')) as CatalogKind;
  if (!Object.hasOwn(MODULE, kind)) throw new Error('Tipo de contenido inválido.');
  const panelModule = MODULE[kind];
  await requirePanelModule(panelModule);
  const id = String(formData.get('documentId') || '');
  const name = String(formData.get('nombre') || '').trim();
  if (name.length < 2) throw new Error('El nombre debe tener al menos 2 caracteres.');

  const data: Record<string, unknown> = { nombre: name, activo: formData.get('activo') === 'on' };
  const description = String(formData.get('descripcion') || '').trim();
  data.descripcion = description || null;

  if (kind === 'productos') {
    const code = String(formData.get('codigoInterno') || '').trim();
    if (code.length < 2) throw new Error('El código interno es obligatorio.');
    data.codigoInterno = code;
    data.precio = String(formData.get('precio') || '') === '' ? null : Number(formData.get('precio'));
    if (data.precio !== null && (!Number.isFinite(data.precio) || Number(data.precio) < 0)) throw new Error('El precio debe ser un número igual o mayor que cero.');
    data.mostrarPrecio = formData.get('mostrarPrecio') === 'on';
    data.disponibilidad = String(formData.get('disponibilidad') || 'Disponible');
    if (!['Disponible', 'Consultar en tienda'].includes(String(data.disponibilidad))) throw new Error('Seleccioná una opción de disponibilidad válida.');
    data.destacado = formData.get('destacado') === 'on';
    const categoryId = String(formData.get('categoria') || '');
    const brandId = String(formData.get('marca') || '');
    if (!categoryId || !brandId) throw new Error('Seleccioná una categoría y una marca.');
    data.categoria = { connect: [categoryId] };
    data.marca = { connect: [brandId] };
    const features = String(formData.get('caracteristicas') || '').split('\n').map((line) => line.trim()).filter(Boolean);
    data.caracteristicas = features.map((line) => {
      const [nombre, ...rest] = line.split('|');
      return { nombre: nombre.trim(), valor: rest.join('|').trim() || 'Incluido' };
    });
    const text = description;
    data.descripcion = text ? [{ type: 'paragraph', children: [{ type: 'text', text }] }] : [];
  } else if (kind === 'categorias') {
    data.icono = String(formData.get('icono') || '').trim() || null;
  }

  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
  if (!token) redirect('/panel/login');

  const uploads = new FormData();
  const mediaFields = kind === 'productos' ? ['imagenPrincipal', 'galeria'] : [kind === 'marcas' ? 'logo' : 'iconoImagen'];
  const uploadedFields: Record<string, string> = {};
  const selectedGalleryCount = formData.getAll('galeria').filter((file) => file instanceof File && file.size > 0).length;
  const existingGalleryCount = formData.getAll('galeriaActual').length;
  if (kind === 'productos' && selectedGalleryCount + existingGalleryCount > 4) throw new Error('La galería admite hasta cuatro imágenes adicionales.');
  for (const field of mediaFields) {
    for (const file of formData.getAll(field)) {
      if (!(file instanceof File) || file.size === 0) continue;
      if (!file.type.startsWith('image/')) throw new Error('Seleccioná únicamente archivos de imagen.');
      if (file.size > 10 * 1024 * 1024) throw new Error('Cada imagen debe pesar como máximo 10 MB.');
      uploads.append('files', file, file.name);
      uploadedFields[field] = `${uploadedFields[field] ? `${uploadedFields[field]},` : ''}${file.name}`;
    }
  }
  const uploadCount = [...uploads.entries()].length;
  if (kind === 'productos' && uploadCount > 5) throw new Error('Podés subir una imagen principal y hasta cuatro de galería por guardado.');
  if (uploadCount) {
    const mediaResponse = await fetch(`${getApiUrl()}/admin/${kind}/media`, {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: uploads, cache: 'no-store',
    });
    const mediaResult = await mediaResponse.json().catch(() => null);
    if (!mediaResponse.ok) throw new Error(mediaResult?.error?.message || 'No se pudieron cargar las imágenes.');
    const rawMedia: unknown = Array.isArray(mediaResult) ? mediaResult : Array.isArray(mediaResult?.data) ? mediaResult.data : [];
    const media = rawMedia as { id: number }[];
    if (kind === 'productos') {
      let mediaIndex = 0;
      if (uploadedFields.imagenPrincipal) data.imagenPrincipal = media[mediaIndex++]?.id;
      const current = formData.getAll('galeriaActual').map((id) => Number(id)).filter(Number.isInteger);
      if (uploadedFields.galeria || formData.get('tieneGaleriaActual') === 'true') data.galeria = { set: [...current, ...media.slice(mediaIndex).map((item) => item.id)] };
    } else if (kind === 'marcas') data.logo = media[0]?.id;
    else data.iconoImagen = media[0]?.id;
  }
  const endpoint = `${getApiUrl()}/admin/${kind}${id ? `/${encodeURIComponent(id)}` : ''}`;
  const response = await fetch(endpoint, {
    method: id ? 'PUT' : 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ data }),
    cache: 'no-store',
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error?.message || `No se pudo guardar el contenido (HTTP ${response.status}).`);
  }
  revalidatePath(`/panel/${kind}`);
  redirect(`/panel/${kind}?guardado=1`);
}
