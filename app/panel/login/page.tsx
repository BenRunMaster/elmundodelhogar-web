import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/panel-auth-forms';
import { PanelAuthFrame } from '@/components/panel-auth-frame';
import { getPanelUser } from '@/lib/panel-auth';

export const metadata = { title: 'Iniciar sesión | Panel de gestión' };

async function LoginContent({ searchParams }: { searchParams: Promise<{ restablecida?: string }> }) {
  if (await getPanelUser()) redirect('/panel');
  const params = await searchParams;
  return <PanelAuthFrame title="Iniciar sesión" description="Ingresá tus credenciales para continuar."><LoginForm restored={params.restablecida === '1'} /></PanelAuthFrame>;
}

export default function PanelLoginPage({ searchParams }: { searchParams: Promise<{ restablecida?: string }> }) {
  return <Suspense fallback={<main className="panel-auth-page"><p role="status">Cargando acceso al panel…</p></main>}><LoginContent searchParams={searchParams} /></Suspense>;
}
