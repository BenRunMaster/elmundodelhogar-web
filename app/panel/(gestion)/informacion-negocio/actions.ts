'use server';

import { revalidatePath } from 'next/cache';
import { getPanelUser } from '@/lib/panel-auth';
import { panelRequest } from '@/lib/panel-api';
import { networks } from '@/lib/site-contact';

async function failure(response: Response) {
  if (response.status === 401) return { loginRequired: true };
  const body = await response.json().catch(() => null);
  return { error: String(body?.error?.message || 'No se pudo guardar la información del negocio.') };
}

export async function saveBusiness(
  form: FormData,
): Promise<{ error?: string; loginRequired?: boolean; ok?: boolean }> {
  const user = await getPanelUser({ reportFailures: true });
  if (!user) return { loginRequired: true };
  if (!user.permisos.informacionNegocio) return { error: 'No tenés permiso para editar el negocio.' };
  const value = (key: string) => String(form.get(key) ?? '').trim();
  const fields = [
    'nombre',
    'telefono',
    'whatsapp',
    'correoContacto',
    'direccion',
    'ciudad',
    'descripcion',
    'textoPrincipal',
    'textoSecundario',
  ];
  if (fields.some((key) => !value(key))) return { error: 'Completá los campos obligatorios.' };
  const digits = value('whatsapp').replace(/\D/g, '');
  if (!/^[+\d ()-]+$/.test(value('whatsapp')) || !/^\d{8,15}$/.test(digits))
    return { error: 'Revisá el número de WhatsApp e incluí el código de país.' };
  const redesSociales: {nombre: string; url: string; activo: boolean}[] = [];
  for (const id of form.getAll('red')) {
    const nombre = value('nombre-' + id),
      url = value('url-' + id);
    if (!Object.hasOwn(networks, nombre) || !/^https?:\/\//i.test(url) || !URL.canParse(url))
      return { error: 'Ingresá un enlace válido para cada red social.' };
    if (redesSociales.some((red) => red.url === url))
      return { error: 'Hay enlaces repetidos en las redes sociales.' };
    redesSociales.push({ nombre, url, activo: form.has('activo-' + id) });
  }
  if (redesSociales.length > 10) return { error: 'Podés registrar hasta diez redes sociales.' };
  const data: Record<string, unknown> = {
    ...Object.fromEntries(fields.map((k) => [k, value(k)])),
    redesSociales,
  };
  const response = await panelRequest('/admin/negocio?status=published', {
    method: 'PUT',
    body: JSON.stringify({ data }),
  });
  if (!response.ok) return failure(response);
  for (const path of ['/panel/informacion-negocio', '/contacto', '/sucursales', '/productos', '/'])
    revalidatePath(path);
  return { ok: true };
}
