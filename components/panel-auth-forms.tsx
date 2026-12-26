'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import type { ReactNode } from 'react';
import { forgotPasswordAction, loginAction, resetPasswordAction } from '@/app/panel/actions';

function FieldIcon({ kind }: { kind: 'mail' | 'lock' }) {
  return kind === 'mail'
    ? <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>
    : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/></svg>;
}

function MailSuccessIcon() {
  return <svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><rect x="7" y="12" width="48" height="39" rx="6"/><path d="m10 17 21 17 21-17"/><circle cx="48" cy="46" r="13" fill="#075ff2" stroke="#fff" strokeWidth="3"/><path d="m42 46 4 4 8-9" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function InputControl({ kind, children }: { kind: 'mail' | 'lock'; children: ReactNode }) {
  return <span className="panel-input-control"><span className="panel-input-icon"><FieldIcon kind={kind}/></span>{children}</span>;
}

export function LoginForm({ restored = false }: { restored?: boolean }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const [showPassword, setShowPassword] = useState(false);
  return <form action={action} className="panel-auth-form">
    {restored && <p className="panel-alert panel-alert-success">Contrase&ntilde;a actualizada. Ya pod&eacute;s iniciar sesi&oacute;n.</p>}
    <label>Correo electr&oacute;nico<InputControl kind="mail"><input name="identifier" type="email" autoComplete="username" placeholder="tu@correo.com" required /></InputControl></label>
    <label>Contrase&ntilde;a<InputControl kind="lock"><span className="panel-password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Tu contraseña" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}>{showPassword ? 'Ocultar' : 'Ver'}</button></span></InputControl></label>
    <div className="panel-auth-options"><label className="panel-checkbox"><input type="checkbox" name="remember" /> Recordarme 14 días</label><Link href="/panel/recuperar-contrasena">&iquest;Olvidaste tu contrase&ntilde;a?</Link></div>
    {state?.error && <p className="panel-alert panel-alert-error" role="alert">{state.error}</p>}
    <button className="panel-primary-button" disabled={pending}>{pending ? 'Ingresando...' : 'Iniciar sesi\u00f3n'}</button>
  </form>;
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, undefined);
  if (state?.success) return <div className="panel-success-card"><span aria-hidden="true"><MailSuccessIcon/></span><h2>Revisa tu correo</h2><p>{state.success}</p><Link className="panel-primary-button" href="/panel/login">Volver al inicio de sesi&oacute;n</Link><Link className="panel-inline-link" href="/panel/recuperar-contrasena">Reenviar enlace</Link></div>;
  return <form action={action} className="panel-auth-form">
    <label>Correo electr&oacute;nico<InputControl kind="mail"><input name="email" type="email" autoComplete="email" placeholder="tu@correo.com" required /></InputControl></label>
    {state?.error && <p className="panel-alert panel-alert-error" role="alert">{state.error}</p>}
    <button className="panel-primary-button" disabled={pending}>{pending ? 'Enviando...' : 'Enviar enlace'}</button>
    <Link className="panel-auth-back" href="/panel/login">Volver al inicio de sesi&oacute;n</Link>
  </form>;
}

export function ResetPasswordForm({ code, invitation = false }: { code: string; invitation?: boolean }) {
  const [state, action, pending] = useActionState(resetPasswordAction, undefined);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  return <form action={action} className="panel-auth-form">
    {invitation && <input type="hidden" name="invitation" value="1" />}
    <input type="hidden" name="code" value={code} />
    <label>Nueva contrase&ntilde;a<InputControl kind="lock"><span className="panel-password-field"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={12} required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Ocultar contrase\u00f1a' : 'Mostrar contrase\u00f1a'} aria-pressed={showPassword}>{showPassword ? 'Ocultar' : 'Ver'}</button></span></InputControl></label>
    <label>Confirmar contrase&ntilde;a<InputControl kind="lock"><span className="panel-password-field"><input name="passwordConfirmation" type={showConfirmation ? 'text' : 'password'} autoComplete="new-password" minLength={12} required /><button type="button" onClick={() => setShowConfirmation((value) => !value)} aria-label={showConfirmation ? 'Ocultar contrase\u00f1a' : 'Mostrar contrase\u00f1a'} aria-pressed={showConfirmation}>{showConfirmation ? 'Ocultar' : 'Ver'}</button></span></InputControl></label>
    {state?.error && <p className="panel-alert panel-alert-error" role="alert">{state.error}</p>}
    <button className="panel-primary-button" disabled={pending}>{pending ? 'Guardando...' : invitation ? 'Activar mi cuenta' : 'Restablecer contrase\u00f1a'}</button>
  </form>;
}
