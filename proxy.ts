import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, readSession, renew, sessionCookie, revoke } from './lib/panel-session';

// Renew before rendering or running an action, including when a sleeping tab wakes.
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path === '/panel/sesion' || (path === '/panel/login' && request.method === 'POST'))
    return NextResponse.next();
  const value = request.cookies.get(COOKIE)?.value;
  if (!value) return NextResponse.next();
  const session = readSession(value);
  if (session && Date.now() < session.deadline) {
    if (Date.now() < session.renewAt) return NextResponse.next();
    try {
      const active = await renew(session);
      if (active) {
        const cookie = sessionCookie(active);
        request.cookies.set(COOKIE, cookie.value);
        const response = NextResponse.next({ request: { headers: request.headers } });
        response.cookies.set(cookie);
        return response;
      }
    } catch {
      return new NextResponse('No se pudo renovar la sesión. Intentá de nuevo.', { status: 503 });
    }
  } else if (session) await revoke(session);
  request.cookies.delete(COOKIE);
  const response = NextResponse.next({ request: { headers: request.headers } });
  response.cookies.delete(COOKIE);
  return response;
}
export const config = { matcher: '/panel/:path*' };
