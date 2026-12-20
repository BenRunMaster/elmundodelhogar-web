'use client';

import Link from 'next/link';
import type { FormEvent } from 'react';
import { useRef } from 'react';
import Swal from 'sweetalert2';
import { deleteCatalogAction, setProductActiveAction } from '@/app/panel/catalog-actions';

export function ProductRowActions({ id, name, active, status }: { id: string; name: string; active: boolean; status: string }) {
  const confirmedDelete = useRef(false);

  async function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (confirmedDelete.current) {
      confirmedDelete.current = false;
      return;
    }
    event.preventDefault();
    const form = event.currentTarget;
    const result = await Swal.fire({
      icon: 'warning',
      title: `¿Eliminar “${name}”?`,
      text: 'Se quitará del catálogo público y esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
      reverseButtons: true,
      buttonsStyling: false,
      customClass: {
        popup: 'panel-swal-popup panel-swal-error',
        title: 'panel-swal-title',
        htmlContainer: 'panel-swal-content',
        confirmButton: 'panel-swal-danger-confirm',
        cancelButton: 'panel-swal-cancel',
      },
    });
    if (result.isConfirmed) {
      confirmedDelete.current = true;
      form.requestSubmit();
    }
  }

  return <div className="panel-product-row-actions">
    <Link className="panel-catalog-secondary" href={`/panel/productos/${id}/editar?status=${status}`}>Editar</Link>
    <details className="panel-product-more">
      <summary aria-label={`Más acciones para ${name}`}>⋮</summary>
      <div className="panel-product-menu">
        <form action={setProductActiveAction}>
          <input type="hidden" name="id" value={id}/>
          <input type="hidden" name="activo" value={String(!active)}/>
          <button type="submit">{active ? 'Desactivar producto' : 'Activar producto'}</button>
        </form>
        <form action={deleteCatalogAction} onSubmit={confirmDelete}>
          <input type="hidden" name="kind" value="productos"/>
          <input type="hidden" name="id" value={id}/>
          <button className="is-danger" type="submit">Eliminar producto</button>
        </form>
      </div>
    </details>
  </div>;
}
