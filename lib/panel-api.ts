import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiUrl, PANEL_SESSION_COOKIE, type PanelModule } from '@/lib/panel-auth';

export async function panelRequest(path: string, init: RequestInit = {}) {
  const token = (await cookies()).get(PANEL_SESSION_COOKIE)?.value;
  if (!token) redirect('/panel/login');
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${getApiUrl()}${path}`, { ...init, headers, cache: 'no-store' });
  return response;
}

export async function requirePanelModule(module: PanelModule) {
  const { getPanelUser } = await import('@/lib/panel-auth');
  const user = await getPanelUser();
  if (!user) redirect('/panel/login');
  if (!user.permisos[module]) redirect('/panel');
  return user;
}

export async function panelData<T>(path: string): Promise<T> {
  const response = await panelRequest(path);
  if (!response.ok) throw new Error(`No se pudo cargar ${path} (HTTP ${response.status}).`);
  const result = await response.json();
  return result.data as T;
}
