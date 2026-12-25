import 'server-only';

import { cookies } from 'next/headers';

export const PANEL_SESSION_COOKIE = 'emdh-panel-session';
const API_URL = (process.env.STRAPI_API_URL || 'http://localhost:1337/api').replace(/\/$/, '');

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
  rol: 'panel-admin' | 'panel-editor';
  permisos: Record<PanelModule, boolean>;
};

const MODULES: PanelModule[] = [
  'productos', 'categorias', 'marcas', 'promociones', 'banners',
  'sucursales', 'informacionNegocio', 'usuarios',
];

export function getApiUrl() {
  return API_URL;
}

export async function getPanelUser({ reportFailures = false } = {}): Promise<PanelUser | null> {
  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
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
      rol: role,
      permisos,
    };
  } catch (error) {
    if (reportFailures) throw error;
    return null;
  }
}
