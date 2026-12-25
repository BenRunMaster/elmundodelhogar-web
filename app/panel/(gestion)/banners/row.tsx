'use client';
import Link from 'next/link';
import Swal from 'sweetalert2';
import { useRef, useTransition } from 'react';
import { changeBanner } from './actions';

export function RowActions({ id, title: name, active }: { id: string; title: string; active: boolean }) {
  const [pending, start] = useTransition();
  const menu = useRef<HTMLDetailsElement>(null);
  async function confirm(action: 'activar' | 'desactivar' | 'eliminar') {
    if (menu.current) menu.current.open = false;
    const label = {
      activar: 'Activar',
      desactivar: 'Deshabilitar',
      eliminar: 'Eliminar banner',
    }[action];
    const result = await Swal.fire({
      title: label,
      text: name + (action === 'eliminar' ? '. Esta acción es definitiva.' : ''),
      icon: 'warning',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      confirmButtonText: label,
      confirmButtonColor: action === 'eliminar' ? '#be303f' : '#1677dd',
      customClass: { popup: 'panel-swal-popup' },
    });
    if (result.isConfirmed)
      start(async () => {
        try {
          const error = await changeBanner(id, action);
          if (error) await Swal.fire('No se pudo completar', error, 'error');
        } catch {
          await Swal.fire('No se pudo conectar con el servidor', '', 'error');
        }
      });
  }
  return (
    <div className="panel-category-actions">
      <Link className="panel-catalog-secondary" href={'/panel/banners/' + id + '/editar'}>
        Editar
      </Link>
      <details
        ref={menu}
        name="banner-actions"
        className="panel-product-more"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }
        }}
      >
        <summary aria-label={'Más acciones de ' + name}>⋮</summary>
        <div className="panel-product-menu">
          <button disabled={pending} onClick={() => confirm(active ? 'desactivar' : 'activar')}>
            {pending ? 'Procesando…' : active ? 'Deshabilitar' : 'Activar'}
          </button>
          <button className="is-danger" disabled={pending} onClick={() => confirm('eliminar')}>
            Eliminar
          </button>
        </div>
      </details>
    </div>
  );
}
