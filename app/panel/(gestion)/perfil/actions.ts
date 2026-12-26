'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { panelRequest } from '@/lib/panel-api';
import { currentSession } from '@/lib/panel-auth';
import { COOKIE, credentials, sessionCookie, IDLE } from '@/lib/panel-session';

export async function changePassword(form: FormData) {
  const currentPassword = String(form.get('currentPassword') || '');
  const password = String(form.get('password') || '');
  const passwordConfirmation = String(form.get('passwordConfirmation') || '');
  if (!currentPassword) return { error: 'Ingresá tu contraseña actual.' };
  if (password !== passwordConfirmation) return { error: 'Las contraseñas no coinciden.' };
  if (password === currentPassword) return { error: 'La contraseña nueva debe ser diferente de la actual.' };
  if (password.length < 12 || new TextEncoder().encode(password).length > 72)
    return { error: 'Usá al menos 12 caracteres y un máximo de 72 bytes.' };
  const response = await panelRequest('/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, password, passwordConfirmation }),
  });
  if (response.status === 401) redirect('/panel/login');
  if (!response.ok)
    return {
      error:
        response.status === 400
          ? 'Revisá tu contraseña actual y la nueva contraseña.'
          : response.status === 429
            ? 'Esperá un momento antes de intentarlo de nuevo.'
            : 'No se pudo cambiar la contraseña.',
    };
  const session = await currentSession();
  const jar = await cookies();
  if (!session) {
    jar.delete(COOKIE);
    redirect('/panel/login?restablecida=1');
  }
  const tokens = credentials(response, await response.json());
  jar.set(
    sessionCookie({
      ...session,
      ...tokens,
      deadline: session.remember ? session.deadline : Date.now() + IDLE,
    }),
  );
  return { ok: true };
}
