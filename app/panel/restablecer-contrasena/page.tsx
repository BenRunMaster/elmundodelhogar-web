import { Suspense } from 'react';
import Link from 'next/link';
import { ResetPasswordForm } from '@/components/panel-auth-forms';
import { PanelAuthFrame } from '@/components/panel-auth-frame';

export const metadata = { title: 'Nueva contraseña | Panel de gestión' };

async function ResetPasswordContent({ searchParams }: { searchParams: Promise<{ code?: string | string[] }> }) {
  const params = await searchParams;
  const code = typeof params.code === 'string' ? params.code : '';
  return <PanelAuthFrame title="Crear nueva contraseña" description="Elegí una contraseña segura para volver a acceder al panel.">{code ? <ResetPasswordForm code={code} /> : <div className="panel-alert panel-alert-error">El enlace no es válido. <Link href="/panel/recuperar-contrasena">Solicitá uno nuevo.</Link></div>}</PanelAuthFrame>;
}

export default function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ code?: string | string[] }> }) {
  return <Suspense fallback={<main className="panel-auth-page"><p role="status">Cargando formulario…</p></main>}><ResetPasswordContent searchParams={searchParams} /></Suspense>;
}
