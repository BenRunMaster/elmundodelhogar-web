'use client';

import { useSyncExternalStore } from 'react';
import { PanelAuthFrame } from '@/components/panel-auth-frame';
import { ResetPasswordForm } from '@/components/panel-auth-forms';

function subscribe(notify: () => void) {
  window.addEventListener('hashchange', notify);
  return () => window.removeEventListener('hashchange', notify);
}

// The fragment stays out of HTTP requests and access logs.
export default function InvitationPage() {
  const code = useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => null,
  );
  return (
    <PanelAuthFrame
      title="Activá tu cuenta"
      description="Creá una contraseña de al menos 12 caracteres para ingresar al panel."
    >
      {code === null ? (
        <p>Cargando invitación…</p>
      ) : /^[a-f0-9]{64}$/.test(code) ? (
        <ResetPasswordForm code={code} invitation />
      ) : (
        <p className="panel-alert panel-alert-error">
          Enlace incompleto. Pedí otra invitación al administrador.
        </p>
      )}
    </PanelAuthFrame>
  );
}
