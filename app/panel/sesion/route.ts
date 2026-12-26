import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE, IDLE, readSession, renew, revoke, sessionCookie } from '@/lib/panel-session';

export async function POST(request: NextRequest) {
  if (
    request.headers.get('x-panel-session') !== '1' ||
    (request.headers.get('sec-fetch-site') || 'same-origin') !== 'same-origin'
  )
    return new NextResponse(null, { status: 403 });
  const session = readSession(request.cookies.get(COOKIE)?.value);
  const expired = () => new NextResponse(null, { status: 401 });
  if (!session) return expired();
  const { id, age } = await request.json();
  if (id && id !== session.id) return new NextResponse(null, { status: 409 });
  if (session.deadline <= Date.now()) {
    await revoke(session);
    const result = expired();
    result.cookies.delete(COOKIE);
    return result;
  }
  try {
    const next = await renew(session);
    if (!next) return expired();
    const activity = !next.remember && typeof age === 'number' && age >= 0 && age < IDLE;
    if (activity) next.deadline = Math.max(next.deadline, Date.now() + IDLE - age);
    const response = NextResponse.json({
      id: next.id,
      remaining: next.deadline - Date.now(),
      remember: next.remember,
      refreshIn: next.renewAt - Date.now(),
    });
    if (activity || next !== session) response.cookies.set(sessionCookie(next));
    return response;
  } catch {
    return new NextResponse(null, { status: 503 });
  }
}
