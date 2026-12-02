'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { forgotPasswordAction, loginAction, resetPasswordAction } from '@/app/panel/actions';

export function LoginForm({ restored = false }: { restored?: boolean }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const [showPassword, setShowPassword] = useState(false);
  return <form action={action} className="panel-auth-form">
    {restored && <p className="panel-alert panel-alert-success">Contraseña actualizada. Ya podés iniciar sesión.</p>}
    <label>Correo electrónico<input name="identifier" type="email" autoComplete="username" placeholder="tu@correo.com" required /></label>
    <label>Contraseña<span className="panel-password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Tu contraseña" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? 'Ocultar' : 'Ver'}</button></span></label>
    <div className="panel-auth-options"><label className="panel-checkbox"><input type="checkbox" name="remember" /> Recordarme</label><Link href="/panel/recuperar-contrasena">¿Olvidaste tu contraseña?</Link></div>
    {state?.error && <p className="panel-alert panel-alert-error" role="alert">{state.error}</p>}
    <button className="panel-primary-button" disabled={pending}>{pending ? 'Ingresando…' : 'Iniciar sesión'}</button>
  </form>;
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, undefined);
  if (state?.success) return <div className="panel-success-card"><span aria-hidden="true">✉</span><h2>Revisá tu correo</h2><p>{state.success}</p><Link className="panel-primary-button" href="/panel/login">Volver al inicio de sesión</Link><Link className="panel-inline-link" href="/panel/recuperar-contrasena">Reenviar enlace</Link></div>;
  return <form action={action} className="panel-auth-form">
    <label>Correo electrónico<input name="email" type="email" autoComplete="email" placeholder="tu@correo.com" required /></label>
    {state?.error && <p className="panel-alert panel-alert-error" role="alert">{state.error}</p>}
    <button className="panel-primary-button" disabled={pending}>{pending ? 'Enviando…' : 'Enviar enlace'}</button>
    <Link className="panel-auth-back" href="/panel/login">Volver al inicio de sesión</Link>
  </form>;
}

export function ResetPasswordForm({ code }: { code: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, undefined);
  return <form action={action} className="panel-auth-form">
    <input type="hidden" name="code" value={code} />
    <label>Nueva contraseña<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
    <label>Confirmar contraseña<input name="passwordConfirmation" type="password" autoComplete="new-password" minLength={12} required /></label>
    {state?.error && <p className="panel-alert panel-alert-error" role="alert">{state.error}</p>}
    <button className="panel-primary-button" disabled={pending}>{pending ? 'Guardando…' : 'Restablecer contraseña'}</button>
  </form>;
}
