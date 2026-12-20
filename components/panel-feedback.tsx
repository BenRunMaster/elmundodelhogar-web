'use client';

import { useEffect, useRef } from 'react';
import Swal from 'sweetalert2';

export function PanelFeedback({ show, message = '', variant = 'success', title }: { show: boolean; message?: string; variant?: 'success' | 'error'; title?: string }) {
  const shown = useRef(false);

  useEffect(() => {
    if (!show || shown.current) return;
    shown.current = true;
    void Swal.fire({
      icon: variant,
      title: title || (variant === 'success' ? 'Producto guardado correctamente' : 'No se pudo guardar'),
      ...(message ? { text: message } : {}),
      confirmButtonText: 'Entendido',
      buttonsStyling: false,
      customClass: {
        popup: `panel-swal-popup ${variant === 'error' ? 'panel-swal-error' : ''}`,
        title: 'panel-swal-title',
        htmlContainer: 'panel-swal-content',
        confirmButton: 'panel-swal-confirm',
      },
    });
  }, [show, variant, title, message]);

  return null;
}
