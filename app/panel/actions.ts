'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {getApiUrl} from '@/lib/panel-auth';
import {COOKIE, credentials, newSession, readSession, revoke, sessionCookie} from '@/lib/panel-session';

export type AuthFormState = { error?: string; success?: string } | undefined;

export async function loginAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const identifier = String(formData.get('identifier') || '').trim();
  const password = String(formData.get('password') || '');
  if (!identifier || !password) return { error: 'Ingresá tu correo y contraseña.' };

  try {
    const response = await fetch(`${getApiUrl()}/auth/local`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
      cache: 'no-store',
    });
    const result = await response.json();
    if (!response.ok || !result?.jwt) {
      return { error: 'No pudimos iniciar sesión. Revisá tus credenciales o contactá al administrador.' };
    }

    const session=newSession(credentials(response,result),formData.get('remember')==='on');
    (await cookies()).set(sessionCookie(session));
  } catch {
    return { error: 'No fue posible conectar con el servidor. Intentá de nuevo.' };
  }

  redirect('/panel');
}

export async function forgotPasswordAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get('email') || '').trim();
  if (!email) return { error: 'Ingresá tu correo electrónico.' };

  try {
    await fetch(`${getApiUrl()}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
      cache: 'no-store',
    });
  } catch {
    return { error: 'No fue posible conectar con el servidor. Intentá de nuevo.' };
  }

  // El mensaje es el mismo exista o no la cuenta, para no revelar usuarios registrados.
  return { success: 'Si el correo existe en el sistema, te enviaremos un enlace para restablecer tu contraseña.' };
}

export async function resetPasswordAction(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const invitation = formData.get('invitation') === '1';
  const code = String(formData.get('code') || '');
  const password = String(formData.get('password') || '');
  const passwordConfirmation = String(formData.get('passwordConfirmation') || '');
  if (!code) return { error: 'El enlace no contiene un código válido. Solicitá uno nuevo.' };
  if (password.length < 12) return { error: 'La contraseña debe tener al menos 12 caracteres.' };
  if (invitation && new TextEncoder().encode(password).length > 72) return { error: 'La contraseña supera los 72 bytes. Usá una más corta.' };
  if (password !== passwordConfirmation) return { error: 'Las contraseñas no coinciden.' };

  try {
    const response = await fetch(`${getApiUrl()}/${invitation ? 'panel/aceptar-invitacion' : 'auth/reset-password'}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, password, passwordConfirmation }),
      cache: 'no-store',
    });
    if (!response.ok) return { error: invitation ? 'La invitación venció o ya fue utilizada. Pedí otra al administrador.' : 'El enlace venció o ya fue utilizado. Solicitá uno nuevo.' };
  } catch {
    return { error: 'No fue posible conectar con el servidor. Intentá de nuevo.' };
  }

  redirect('/panel/login?restablecida=1');
}

export async function logoutAction() {
  const jar = await cookies();
  const session=readSession(jar.get(COOKIE)?.value);
  if(session)await revoke(session);
  jar.delete(COOKIE);
  redirect('/panel/login');
}
