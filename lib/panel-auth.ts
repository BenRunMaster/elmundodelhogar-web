import 'server-only';

import { cookies } from 'next/headers';

import { API_URL, COOKIE, readSession } from './panel-session';
export async function currentSession() {
  const session = readSession((await cookies()).get(COOKIE)?.value);
  return session && Date.now() < session.deadline ? session : null;
}
export async function panelToken() {
  return (await currentSession())?.access;
}

export type PanelModule =
  | 'productos'
  | 'categorias'
  | 'marcas'
  | 'promociones'
  | 'banners'
  | 'sucursales'
  | 'informacionNegocio'
  | 'usuarios';

export type PanelUser = {
  id: number;
  nombre: string;
  correo: string;
  superAdmin: boolean;
  rol: 'panel-admin' | 'panel-editor';
  permisos: Record<PanelModule, boolean>;
};

const MODULES: PanelModule[] = [
  'productos',
  'categorias',
  'marcas',
  'promociones',
  'banners',
  'sucursales',
  'informacionNegocio',
  'usuarios',
];

export function getApiUrl() {
  return API_URL;
}

export async function getPanelUser({ reportFailures = false } = {}): Promise<PanelUser | null> {
  const token = await panelToken();
  if (!token) return null;

  try {
    const response = await fetch(`${API_URL}/panel/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });
    if (!response.ok) {
      if (reportFailures && response.status !== 401 && response.status !== 403)
        throw new Error('No se pudo consultar la sesión.');
      return null;
    }

    const result = await response.json();
    const raw = result?.data ?? result;
    const role = raw?.rol;
    if (!raw?.id || !['panel-admin', 'panel-editor'].includes(role)) return null;

    const permisos = Object.fromEntries(
      MODULES.map((module) => [module, raw.permisos?.[module] === true]),
    ) as Record<PanelModule, boolean>;

    return {
      id: raw.id,
      nombre: raw.nombre,
      correo: raw.correo,
      superAdmin: role === 'panel-admin' && raw.superAdmin === true,
      rol: role,
      permisos,
    };
  } catch (error) {
    if (reportFailures) throw error;
    return null;
  }
}
