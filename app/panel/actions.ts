'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getApiUrl, PANEL_SESSION_COOKIE } from '@/lib/panel-auth';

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

    (await cookies()).set(PANEL_SESSION_COOKIE, result.jwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      ...(formData.get('remember') === 'on' ? { maxAge: 60 * 60 * 24 * 14 } : {}),
    });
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
  const code = String(formData.get('code') || '');
  const password = String(formData.get('password') || '');
  const passwordConfirmation = String(formData.get('passwordConfirmation') || '');
  if (!code) return { error: 'El enlace no contiene un código válido. Solicitá uno nuevo.' };
  if (password.length < 12) return { error: 'La contraseña debe tener al menos 12 caracteres.' };
  if (password !== passwordConfirmation) return { error: 'Las contraseñas no coinciden.' };

  try {
    const response = await fetch(`${getApiUrl()}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, password, passwordConfirmation }),
      cache: 'no-store',
    });
    if (!response.ok) return { error: 'El enlace venció o ya fue utilizado. Solicitá uno nuevo.' };
  } catch {
    return { error: 'No fue posible conectar con el servidor. Intentá de nuevo.' };
  }

  redirect('/panel/login?restablecida=1');
}

export async function logoutAction() {
  (await cookies()).delete(PANEL_SESSION_COOKIE);
  redirect('/panel/login');
}
