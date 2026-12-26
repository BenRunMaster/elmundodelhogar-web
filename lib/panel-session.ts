import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from 'node:crypto';

export const COOKIE = 'emdh-panel-session';
export const API_URL = (process.env.STRAPI_API_URL || 'http://localhost:1337/api').replace(/\/$/, '');
export const IDLE = 30 * 60_000;
const REMEMBER = 14 * 86400_000;
export type Session = {
  id: string;
  access: string;
  refresh: string;
  renewAt: number;
  deadline: number;
  remember: boolean;
};

function key() {
  const secret = Buffer.from(process.env.PANEL_SESSION_KEY || '', 'base64');
  if (secret.length !== 32) throw new Error('Configurá PANEL_SESSION_KEY con 32 bytes en Base64.');
  return secret;
}

// Keep Strapi credentials and the server-enforced deadline in one authenticated cookie.
export function sessionCookie(session: Session) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(session), 'utf8'), cipher.final()]);
  const value = Buffer.concat([iv, cipher.getAuthTag(), body]).toString('base64url');
  return {
    name: COOKIE,
    value,
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    ...(session.remember ? { expires: new Date(session.deadline) } : {}),
  };
}

export function readSession(value?: string): Session | null {
  if (!value) return null;
  try {
    const bytes = Buffer.from(value, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key(), bytes.subarray(0, 12));
    decipher.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(
      Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8'),
    );
  } catch {
    return null;
  }
}

export function credentials(response: Response, result: { jwt?: string; refreshToken?: string }) {
  const cookie = response.headers.getSetCookie().find((line) => line.startsWith('strapi_up_refresh='));
  const refresh = result.refreshToken || cookie?.split(';')[0].slice('strapi_up_refresh='.length);
  if (!result.jwt || !refresh) throw new Error('Strapi no devolvió la sesión completa.');
  // Only used for scheduling. Strapi validates the access token on every API call.
  const exp = JSON.parse(Buffer.from(result.jwt.split('.')[1], 'base64url').toString('utf8')).exp;
  if (!Number.isFinite(exp)) throw new Error('Falta el vencimiento del acceso.');
  return { access: result.jwt, refresh, renewAt: exp * 1000 - 60_000 };
}

export function newSession(tokens: ReturnType<typeof credentials>, remember: boolean): Session {
  return { ...tokens, id: randomUUID(), remember, deadline: Date.now() + (remember ? REMEMBER : IDLE) };
}

export async function renew(session: Session): Promise<Session | null> {
  if (session.renewAt > Date.now()) return session;
  const response = await fetch(API_URL + '/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: session.refresh }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if ([400, 401, 403].includes(response.status)) return null;
  if (!response.ok) throw new Error('No se pudo renovar la sesión.');
  return { ...session, ...credentials(response, await response.json()) };
}

export async function revoke(session: Session) {
  try {
    const active = await renew(session);
    if (active)
      await fetch(API_URL + '/auth/logout', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + active.access, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: active.refresh }),
        signal: AbortSignal.timeout(5000),
      });
  } catch {
    // Local logout must still work if Strapi is offline.
  }
}
