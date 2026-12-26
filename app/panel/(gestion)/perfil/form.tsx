'use client';
import { useState, useTransition } from 'react';
import Swal from 'sweetalert2';
import { changePassword } from './actions';

function Secret({ name, label }: { name: string; label: string }) {
  const [show, toggle] = useState(false);
  const current = name === 'currentPassword';
  return (
    <label>
      {label}
      <span className="profile-password">
        <input
          name={name}
          type={show ? 'text' : 'password'}
          autoComplete={current ? 'current-password' : 'new-password'}
          required
          minLength={current ? 1 : 12}
          maxLength={current ? undefined : 72}
        />
        <button
          type="button"
          aria-pressed={show}
          aria-label={(show ? 'Ocultar ' : 'Mostrar ') + label.toLowerCase()}
          onClick={() => toggle(!show)}
        >
          {show ? 'Ocultar' : 'Ver'}
        </button>
      </span>
    </label>
  );
}

export function PasswordForm() {
  const [error, setError] = useState('');
  const [pending, start] = useTransition();
  const [version, reset] = useState(0);
  return (
    <form
      key={version}
      className="panel-category-editor-card panel-category-info-card"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setError('');
        start(async () => {
          const result = await changePassword(data).catch(() => ({
            error: 'No se pudo conectar con el servidor.',
          }));
          if (result.error) {
            setError(result.error);
            return;
          }
          reset((v) => v + 1);
          await Swal.fire({
            title: 'Contraseña actualizada',
            icon: 'success',
            timer: 1600,
            showConfirmButton: false,
            customClass: { popup: 'panel-swal-popup' },
          });
        });
      }}
    >
      <Secret name="currentPassword" label="Contraseña actual" />
      <Secret name="password" label="Nueva contraseña" />
      <small>Usá al menos 12 caracteres y elegí una contraseña diferente de la actual.</small>
      <Secret name="passwordConfirmation" label="Confirmar nueva contraseña" />
      {error && <p role="alert">{error}</p>}
      <div className="panel-catalog-form-actions">
        <button className="panel-catalog-primary" disabled={pending}>
          {pending ? 'Guardando…' : 'Cambiar contraseña'}
        </button>
      </div>
    </form>
  );
}
