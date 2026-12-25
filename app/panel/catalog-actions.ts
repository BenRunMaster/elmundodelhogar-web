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
  if (kind === 'productos' || kind === 'categorias' || kind === 'marcas') {
    revalidatePath('/', 'page');
    revalidatePath('/productos', 'page');
    if (kind === 'productos') revalidatePath('/productos/[documentId]', 'page');
  }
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

export async function setProductActiveAction(formData: FormData) {
  const id = String(formData.get('id') || '');
  const activoValue = formData.get('activo');
  if (!id || !['true', 'false'].includes(String(activoValue))) throw new Error('Datos de producto inválidos.');
  await requirePanelModule('productos');
  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
  if (!token) redirect('/panel/login');
  const activo = activoValue === 'true';
  const response = await fetch(`${getApiUrl()}/admin/productos/${encodeURIComponent(id)}/activo`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ activo }),
    cache: 'no-store',
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.error?.message || `No se pudo ${activo ? 'activar' : 'desactivar'} el producto.`);
  }
  revalidatePath('/panel/productos');
  revalidatePath('/', 'page');
  revalidatePath('/productos', 'page');
  revalidatePath('/productos/[documentId]', 'page');
}

async function persistCatalogAction(formData: FormData, token: string) {
  const kind = String(formData.get('kind')) as CatalogKind;
  if (!Object.hasOwn(MODULE, kind)) throw new Error('Tipo de contenido inválido.');
  const id = String(formData.get('documentId') || '');
  const status = formData.get('status') === 'published' ? 'published' : 'draft';
  const name = String(formData.get('nombre') || '').trim();
  if (name.length < 2) throw new Error('El nombre debe tener al menos 2 caracteres.');

  const data: Record<string, unknown> = { nombre: name, activo: formData.get('activo') === 'on' };
  const description = String(formData.get('descripcion') || '').trim();
  data.descripcion = description || null;

  if (kind === 'productos') {
    if (description.length > 2000) throw new Error('La descripción admite hasta 2,000 caracteres.');
    const code = String(formData.get('codigoInterno') || '').trim();
    if (code.length < 2) throw new Error('El código interno es obligatorio.');
    data.codigoInterno = code;
    data.precio = String(formData.get('precio') || '') === '' ? null : Number(formData.get('precio'));
    if (data.precio !== null && (!Number.isFinite(data.precio) || Number(data.precio) < 0)) throw new Error('El precio debe ser un número igual o mayor que cero.');
    data.mostrarPrecio = formData.get('mostrarPrecio') === 'on';
    data.disponibilidad = String(formData.get('disponibilidad') || 'Disponible');
    if (!['Disponible', 'Consultar en tienda'].includes(String(data.disponibilidad))) throw new Error('Seleccioná una opción de disponibilidad válida.');
    data.destacado = ['true', 'on'].includes(String(formData.get('destacado') || '').toLowerCase());
    const categoryId = String(formData.get('categoria') || '');
    const brandId = String(formData.get('marca') || '');
    if (!categoryId || !brandId) throw new Error('Seleccioná una categoría y una marca.');
    data.categoria = { connect: [categoryId] };
    data.marca = { connect: [brandId] };
    const featureNames = formData.getAll('caracteristicaNombre').map((value) => String(value).trim());
    const featureValues = formData.getAll('caracteristicaValor').map((value) => String(value).trim());
    if (featureNames.length !== featureValues.length) throw new Error('Completá el nombre y el valor de cada característica.');
    data.caracteristicas = featureNames.flatMap((nombre, index) => {
      const valor = featureValues[index];
      if (!nombre && !valor) return [];
      if (!nombre || !valor) throw new Error('Completá el nombre y el valor de cada característica.');
      if (nombre.length > 80) throw new Error('El nombre de cada característica admite hasta 80 caracteres.');
      if (valor.length > 160) throw new Error('El valor de cada característica admite hasta 160 caracteres.');
      return [{ nombre, valor }];
    });
    const text = description;
    data.descripcion = text ? [{ type: 'paragraph', children: [{ type: 'text', text }] }] : [];
  } else if (kind === 'categorias') {
    data.icono = String(formData.get('icono') || '').trim() || null;
  }

  const uploads = new FormData();
  const mediaFields = kind === 'productos' ? ['imagenPrincipal', 'galeria'] : [kind === 'marcas' ? 'logo' : 'iconoImagen'];
  const uploadedFields: Record<string, string> = {};
  const selectedGalleryCount = formData.getAll('galeria').filter((file) => file instanceof File && file.size > 0).length;
  const existingGallery = formData.getAll('galeriaActual').map((value) => Number(value)).filter((value) => Number.isInteger(value) && value > 0);
  const existingGalleryCount = existingGallery.length;
  if (kind === 'categorias' && formData.get('quitarIconoImagen') === 'true') data.iconoImagen = null;
  if (kind === 'productos' && selectedGalleryCount + existingGalleryCount > 4) throw new Error('La galería admite hasta cuatro imágenes adicionales.');
  for (const field of mediaFields) {
    for (const file of formData.getAll(field)) {
      if (!(file instanceof File) || file.size === 0) continue;
      if (kind === 'categorias' && field === 'iconoImagen' && (!/\.(png|svg)$/i.test(file.name) || !['image/png', 'image/svg+xml'].includes(file.type))) {
        throw new Error('El ícono de categoría debe ser un archivo PNG o SVG.');
      }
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
      data.galeria = { set: [...existingGallery, ...media.slice(mediaIndex).map((item) => item.id)] };
    } else if (kind === 'marcas') data.logo = media[0]?.id;
    else data.iconoImagen = media[0]?.id;
  }
  if (kind === 'productos' && !uploadCount) data.galeria = { set: existingGallery };
  const categoryPublish = kind === 'categorias' && formData.get('publishAfterSave') === 'true';
  const query = kind === 'productos' ? `?status=${status}` : kind === 'categorias' ? `?status=${status}${categoryPublish ? '&publishAfterSave=true' : ''}` : '';
  const endpoint = `${getApiUrl()}/admin/${kind}${id ? `/${encodeURIComponent(id)}${query}` : ''}`;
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
  if (kind === 'productos' || kind === 'categorias' || kind === 'marcas') {
    revalidatePath('/', 'page');
    revalidatePath('/productos', 'page');
    if (kind === 'productos') revalidatePath('/productos/[documentId]', 'page');
  }
}

export async function saveCatalogAction(formData: FormData) {
  const kind = String(formData.get('kind')) as CatalogKind;
  if (!Object.hasOwn(MODULE, kind)) throw new Error('Tipo de contenido inválido.');
  await requirePanelModule(MODULE[kind]);
  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
  if (!token) redirect('/panel/login');

  const id = String(formData.get('documentId') || '');
  const status = formData.get('status') === 'published' ? 'published' : 'draft';
  try {
    await persistCatalogAction(formData, token);
  } catch (error) {
    if (kind !== 'productos') throw error;
    const message = error instanceof TypeError
      ? 'No se pudo conectar con el servidor. Revisá la conexión e intentá guardar nuevamente.'
      : error instanceof Error ? error.message : 'Ocurrió un error inesperado al guardar.';
    const destination = id ? `/panel/productos/${encodeURIComponent(id)}/editar` : '/panel/productos/nuevo';
    const query = new URLSearchParams({ status, error: message.slice(0, 300) });
    redirect(`${destination}?${query.toString()}`);
  }

  redirect(`/panel/${kind}?${kind === 'productos' ? `status=${status}&` : ''}guardado=1`);
}

export type ProductSaveState = { attempt: number; ok: boolean; message?: string } | null;

export async function saveProductCatalogAction(_previousState: ProductSaveState, formData: FormData): Promise<ProductSaveState> {
  const kind = String(formData.get('kind')) as CatalogKind;
  if (kind !== 'productos') return { attempt: Date.now(), ok: false, message: 'Formulario de producto inválido.' };
  await requirePanelModule(MODULE.productos);
  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
  if (!token) redirect('/panel/login');

  try {
    await persistCatalogAction(formData, token);
    return { attempt: Date.now(), ok: true };
  } catch (error) {
    return {
      attempt: Date.now(),
      ok: false,
      message: error instanceof TypeError
        ? 'No se pudo conectar con el servidor. Revisá la conexión e intentá guardar nuevamente.'
        : error instanceof Error ? error.message : 'Ocurrió un error inesperado al guardar.',
    };
  }
}
