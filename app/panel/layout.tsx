import 'sweetalert2/dist/sweetalert2.min.css';
import './panel.css';
import type { ReactNode } from 'react';

// El acceso usa cookies y validaciones de sesión, por eso este segmento no se
// puede validar como una navegación instantánea sin ejecutar el servidor.
export const instant = { unstable_disableDevValidation: true };

export default function PanelRoutesLayout({ children }: { children: ReactNode }) {
  return children;
}
