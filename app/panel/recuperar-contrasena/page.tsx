import { ForgotPasswordForm } from '@/components/panel-auth-forms';
import { PanelAuthFrame } from '@/components/panel-auth-frame';

export const metadata = { title: 'Recuperar contraseña | Panel de gestión' };

export default function ForgotPasswordPage() {
  return <PanelAuthFrame title="Recuperar contraseña" description="Ingresá tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña."><ForgotPasswordForm /></PanelAuthFrame>;
}
