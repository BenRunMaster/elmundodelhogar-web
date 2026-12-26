import { PasswordForm } from './form';
import './profile.css';

export default function PasswordPage() {
  return (
    <div className="panel-catalog-page profile-page">
      <div className="panel-page-heading">
        <span>MI CUENTA</span>
        <h1>Cambiar contraseña</h1>
        <p>Ingresá tu contraseña actual y elegí una nueva para acceder al panel.</p>
      </div>
      <PasswordForm />
    </div>
  );
}
