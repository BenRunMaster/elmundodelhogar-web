'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import Swal from 'sweetalert2';
import { DEFAULT_SITE_CONTACT as defaults, networks } from '@/lib/site-contact';
import type { Business } from '@/lib/strapi';
import { saveBusiness } from './actions';
import './business.css';

export function BusinessForm({ business: b }: { business: Business | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const [login, setLogin] = useState(false);
  const [social, setSocial] = useState(() =>
    (b?.redesSociales ?? [{ nombre: 'facebook', url: defaults.facebookUrl, activo: true }]).map(
      (item, id) => ({ ...item, id }),
    ),
  );
  const next = useRef(social.length);
  const submit = (
    <button type="submit" className="panel-catalog-primary" disabled={pending}>
      {pending ? 'Guardando…' : 'Guardar cambios'}
    </button>
  );
  return (
    <div className="panel-catalog-page business-editor">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          setError('');
          setLogin(false);
          start(async () => {
            try {
              const result = await saveBusiness(form);
              if (result.loginRequired) {
                setLogin(true);
                return;
              }
              if (!result.ok) {
                setError(result.error || 'Revisá los datos.');
                return;
              }
              router.refresh();
              void Swal.fire({
                icon: 'success',
                title: 'Información del negocio actualizada',
                confirmButtonText: 'Entendido',
                buttonsStyling: false,
                customClass: {
                  popup: 'panel-swal-popup',
                  title: 'panel-swal-title',
                  confirmButton: 'panel-swal-confirm',
                },
              });
            } catch {
              setError('No se pudo confirmar el guardado. Revisá la conexión e intentá de nuevo.');
            }
          });
        }}
      >
        <div className="panel-page-heading panel-catalog-heading">
          <div>
            <span>NEGOCIO</span>
            <h1>Información del negocio</h1>
            <p>Administrá la información que ven tus clientes en Contacto.</p>
          </div>
          <div className="business-tools">
            <Link className="panel-catalog-secondary" target="_blank" href="/contacto">
              Ver contacto ↗
            </Link>
            {submit}
          </div>
        </div>
        {(login || error) && (
          <p className="business-alert" role="alert">
            {login ? (
              <a href="/panel/login" target="_blank" rel="noreferrer">
                Iniciá sesión en otra pestaña y volvé para guardar.
              </a>
            ) : (
              error
            )}
          </p>
        )}
        <fieldset disabled={pending} className="business-grid">
          <section className="panel-category-editor-card panel-category-info-card">
            <h2>Canales de atención</h2>
            <label>
              Nombre del negocio
              <input name="nombre" required maxLength={160} defaultValue={b?.nombre || defaults.nombre} />
            </label>
            <div className="business-pair">
              <label>
                WhatsApp
                <input
                  type="tel"
                  name="whatsapp"
                  required
                  maxLength={40}
                  defaultValue={b?.whatsapp || defaults.whatsapp}
                />
                <small>Incluí el código de país, por ejemplo +503.</small>
              </label>
              <label>
                Teléfono
                <input
                  name="telefono"
                  type="tel"
                  required
                  maxLength={40}
                  defaultValue={b?.telefono || defaults.phone}
                />
              </label>
            </div>
            <label>
              Correo electrónico
              <input
                type="email"
                required
                name="correoContacto"
                maxLength={160}
                defaultValue={b?.correoContacto || defaults.email}
              />
              <small>Se muestra en el sitio y recibe los mensajes del formulario de contacto.</small>
            </label>
            <label>
              Dirección de Casa Matriz
              <textarea
                name="direccion"
                required
                maxLength={1000}
                defaultValue={b?.direccion || defaults.address}
              />
            </label>
            <label>
              Ciudad y país
              <input name="ciudad" required maxLength={160} defaultValue={b?.ciudad || defaults.city} />
            </label>
          </section>
          <section className="panel-category-editor-card panel-category-info-card">
            <h2>Contáctanos</h2>
            <label>
              Mensaje de bienvenida
              <textarea
                name="descripcion"
                required
                maxLength={3000}
                defaultValue={b?.descripcion || defaults.descripcion}
              />
            </label>
            <h2>Sobre nosotros</h2>
            <label>
              Texto principal
              <textarea
                name="textoPrincipal"
                required
                maxLength={300}
                defaultValue={b?.textoPrincipal || defaults.textoPrincipal}
              />
            </label>
            <label>
              Texto secundario
              <textarea
                name="textoSecundario"
                required
                maxLength={3000}
                defaultValue={b?.textoSecundario || defaults.textoSecundario}
              />
            </label>
          </section>
          <section className="panel-category-editor-card panel-category-info-card business-wide">
            <div className="business-tools">
              <h2>Redes sociales</h2>
              <button
                type="button"
                className="panel-catalog-secondary"
                disabled={social.length >= 10}
                onClick={() =>
                  setSocial([...social, { id: next.current++, nombre: 'instagram', url: '', activo: true }])
                }
              >
                ＋ Agregar red
              </button>
            </div>
            {!social.length && <small>Agregá un enlace para mostrar una red social en el sitio.</small>}
            {social.map((item) => (
              <div key={item.id} className="business-network">
                <input type="hidden" name="red" value={item.id} />
                <label>
                  Red social
                  <select name={'nombre-' + item.id} defaultValue={item.nombre}>
                    {Object.entries(networks).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Enlace del perfil
                  <input
                    type="url"
                    name={'url-' + item.id}
                    defaultValue={item.url}
                    placeholder="https://"
                    maxLength={500}
                    required
                  />
                </label>
                <label className="business-check">
                  <input type="checkbox" name={'activo-' + item.id} defaultChecked={item.activo} />
                  Visible
                </label>
                <button
                  className="panel-catalog-secondary"
                  type="button"
                  onClick={() => setSocial(social.filter((i) => i.id !== item.id))}
                >
                  Quitar
                </button>
              </div>
            ))}
          </section>
        </fieldset>
        <div className="business-tools business-bottom">
          <small>Al guardar, los cambios se publican en el sitio.</small>
          {submit}
        </div>
      </form>
    </div>
  );
}
