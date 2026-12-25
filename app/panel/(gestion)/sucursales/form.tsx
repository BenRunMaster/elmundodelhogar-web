'use client';
import { isGoogleMapsUrl } from '@/lib/google-maps';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { imageUrl, type Branch } from '@/lib/strapi';
import { saveBranch } from './actions';
import './branches.css';

export function BranchForm({ entry }: { entry?: Branch & { activo: boolean } }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const [loginRequired, setLoginRequired] = useState(false);
  const [preview, setPreview] = useState('');
  const [remove, setRemove] = useState(false);
  const [maps, setMaps] = useState(entry?.googleMapsUrl ?? '');
  const link = maps.trim();
  const valid = isGoogleMapsUrl(link);
  const existing = imageUrl(entry?.imagen);
  const photo = preview || (!remove && existing);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  return (
    <div className="panel-catalog-page panel-category-editor-page branch-admin">
      <Link className="panel-catalog-back" href="/panel/sucursales">
        ← Volver a sucursales
      </Link>
      <div className="panel-page-heading panel-catalog-heading">
        <div>
          <span>NEGOCIO</span>
          <h1>{entry ? 'Editar sucursal' : 'Nueva sucursal'}</h1>
          <p>
            Al guardar, la sucursal quedará activa y visible en la web. Los campos con * son obligatorios.
          </p>
        </div>
      </div>
      <form
        className="panel-category-editor-form"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          setError('');
          setLoginRequired(false);
          start(async () => {
            const result = await saveBranch(entry?.documentId || '', data).catch(
              () => 'No se pudo confirmar el guardado. Revisá la conexión y volvé a intentarlo.',
            );
            if (typeof result === 'string') setError(result);
            else if (result.loginRequired) setLoginRequired(true);
            else if (result.savedUrl) router.replace(result.savedUrl);
          });
        }}
      >
        <section className="panel-category-editor-card panel-category-info-card">
          <h2>Información de la sucursal</h2>
          <label>
            Nombre *
            <input
              name="nombre"
              required
              minLength={2}
              maxLength={160}
              defaultValue={entry?.nombre}
              placeholder="Ej. Casa Matriz"
            />
          </label>
          <div className="branch-pair">
            <label>
              Ciudad *
              <input name="ciudad" required minLength={2} maxLength={120} defaultValue={entry?.ciudad} />
            </label>
            <label>
              Teléfono *
              <input
                name="telefono"
                type="tel"
                required
                maxLength={40}
                defaultValue={entry?.telefono}
                placeholder="0000-0000"
              />
            </label>
          </div>
          <label>
            Dirección *<textarea name="direccion" required defaultValue={entry?.direccion} />
          </label>
          <h2>Ubicación en el mapa</h2>
          <label>
            Enlace de Google Maps (opcional)
            <input
              type="url"
              name="googleMapsUrl"
              value={maps}
              maxLength={4096}
              placeholder="https://maps.app.goo.gl/…"
              onChange={(event) => setMaps(event.target.value)}
              aria-invalid={!!link && !valid}
              aria-describedby="map-help"
            />
          </label>
          <small id="map-help">
            En Google Maps, elegí Compartir y luego Copiar enlace. Si lo dejás vacío, se usará la dirección de
            la sucursal.
          </small>
          {link &&
            (valid ? (
              <a className="panel-catalog-secondary" href={link} target="_blank" rel="noopener noreferrer">
                Ver ubicación ↗
              </a>
            ) : (
              <small role="alert">Ingresá un enlace válido de Google Maps con https://.</small>
            ))}
        </section>
        <section className="panel-category-editor-card panel-category-info-card">
          <h2>Fotografía de la sucursal</h2>
          {photo && (
            <Image
              className="branch-photo"
              width={480}
              height={205}
              src={photo}
              unoptimized
              alt="Vista previa de la fachada"
            />
          )}
          <label>
            {existing ? 'Reemplazar fotografía' : 'Seleccionar fotografía'}
            <input
              type="file"
              name="imagen"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.setCustomValidity(
                  file && file.size > 10485760 ? 'La foto debe pesar hasta 10 MB.' : '',
                );
                setPreview(file ? URL.createObjectURL(file) : '');
                setRemove(false);
              }}
            />
          </label>
          <small>JPG, PNG o WebP de hasta 10 MB.</small>
          {existing && !preview && (
            <label className="branch-check">
              <input
                type="checkbox"
                name="quitar"
                checked={remove}
                onChange={(e) => setRemove(e.target.checked)}
              />
              Quitar fotografía
            </label>
          )}
        </section>
        {loginRequired && (
          <p className="branch-error" role="alert">
            Tu sesión ya no es válida.{' '}
            <a href="/panel/login" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>
              Iniciá sesión en otra pestaña
            </a>{' '}
            y volvé acá para guardar los cambios.
          </p>
        )}
        {error && (
          <p className="branch-error" role="alert">
            {error}
          </p>
        )}
        <div className="branch-buttons">
          <Link className="panel-catalog-secondary" href="/panel/sucursales">
            Cancelar
          </Link>
          <button className="panel-catalog-primary" disabled={pending || (!!link && !valid)}>
            {pending ? 'Guardando…' : 'Guardar sucursal'}
          </button>
        </div>
      </form>
    </div>
  );
}
