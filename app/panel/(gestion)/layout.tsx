import { SessionMonitor } from '@/components/session-monitor';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { PanelShell } from '@/components/panel-shell';
import { getPanelUser } from '@/lib/panel-auth';
import type { ReactNode } from 'react';

export const metadata = { title: { default: 'Panel de gestión | El Mundo del Hogar', template: '%s | Panel de gestión' } };

// El control de sesión depende de cookies y puede redirigir; esta sección no
// promete navegación instantánea antes de completar esa comprobación.
export const instant = { unstable_disableDevValidation: true };

async function ProtectedPanel({ children }: { children: ReactNode }) {
  const user = await getPanelUser();
  if (!user) redirect('/panel/login');
  return <PanelShell user={user}><SessionMonitor/>{children}</PanelShell>;
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<main className="panel-loading" role="status">Cargando panel…</main>}><ProtectedPanel>{children}</ProtectedPanel></Suspense>;
}
