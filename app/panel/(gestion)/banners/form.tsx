'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { BannerView } from '@/components/banner-carousel';
import { IconField } from './icon-field';
import { initialDesign, toSlide, type Design, type ButtonSpec } from '@/lib/banner';
import { unwrap, type Banner, type Media } from '@/lib/strapi';
import { saveBanner } from './actions';
import { FieldTitle, TextTools } from './text';
import './banners.css';

const positions = [
  'Arriba a la izquierda',
  'Arriba al centro',
  'Arriba a la derecha',
  'Centro a la izquierda',
  'Centro',
  'Centro a la derecha',
  'Abajo a la izquierda',
  'Abajo al centro',
  'Abajo a la derecha',
];
const empty = { title: '', wide: '', small: '', href: '', design: initialDesign };
function ImageField({
  name,
  media,
  onPick,
  removing,
  setRemoving,
}: {
  name: 'imagen' | 'imagenMovil';
  media: Banner['imagen'];
  onPick: (file?: File) => void;
  removing: boolean;
  setRemoving: (value: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [filename, setFilename] = useState('');
  const current = unwrap<Media>(media);
  const saved = removing ? '' : current?.name || current?.url?.split('/').pop();
  const mobile = name === 'imagenMovil';
  const action = mobile ? 'Quitar imagen móvil' : 'Quitar imagen de escritorio';
  return (
    <span className="bn-file">
      <input
        id={name}
        ref={input}
        type="file"
        name={name}
        required={!mobile && !saved}
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) setRemoving(false);
          setFilename(file?.name || '');
          onPick(file);
        }}
      />
      <span>{saved || filename ? 'Cambiar' : 'Elegir archivo'}</span>
      <span aria-live="polite">
        {filename || saved || (mobile ? 'Se usa la imagen de escritorio' : 'Seleccioná una imagen para guardar')}
        {(filename || saved) && <small>{filename ? 'Pendiente de guardar' : 'Archivo actual'}</small>}
      </span>
      {filename || saved ? (
        <button type="button" className="bn-clear" aria-label={action} title={action}
          onClick={() => {
            if (input.current) input.current.value = '';
            setFilename('');
            setRemoving(true);
            onPick();
          }}>×</button>
      ) : removing && current?.url ? (
        <button type="button" className="bn-undo" onClick={() => setRemoving(false)}>Deshacer</button>
      ) : null}
      {removing && <input type="hidden" name={mobile ? 'quitarMovil' : 'quitarEscritorio'} value="1" />}
    </span>
  );
}
function usePreview() {
  const [url, set] = useState('');
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  return [url, (file?: File) => set(file ? URL.createObjectURL(file) : '')] as const;
}
export function BannerForm({ entry }: { entry?: Banner }) {
  const [version, reset] = useState(0);
  return <Editor key={version} entry={entry} onSaved={() => reset((v) => v + 1)} />;
}

function Editor({ entry, onSaved }: { entry?: Banner; onSaved: () => void }) {
  const router = useRouter();
  const original = entry ? toSlide(entry) : empty;
  const [d, setDesign] = useState<Design>(original.design);
  const [mode, setMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const placement = mode === 'mobile' ? 'mobile' : 'desktop';
  const [wide, setWide] = usePreview();
  const [small, setSmall] = usePreview();
  const [remove, setRemove] = useState(false);
  const [removeWide, setRemoveWide] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  const [title, setTitle] = useState(original.title);
  const [href, setHref] = useState(original.href);
  const slide = {
    ...original,
    title,
    design: d,
    wide: wide || (removeWide ? '' : original.wide),
    small: small || (remove ? '' : original.small),
  };
  const patch = (value: Partial<Design>) => setDesign((old) => ({ ...old, ...value }));
  function button(i: number, value: Partial<ButtonSpec>) {
    setDesign(old => ({ ...old, buttons: old.buttons.map((b, k) => (i === k ? { ...b, ...value } : b)) }));
  }
  const hasContent = !!(d.buttons.length || d.runs.length || d.descriptionRuns?.length);
  return (
    <div className="panel-catalog-page panel-category-editor-page banners-admin">
      <Link className="panel-catalog-back" href="/panel/banners">
        ← Volver a banners
      </Link>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setError('');
          start(async () => {
            const result = await saveBanner(entry?.documentId || '', d, form).catch(
              () => 'No se pudo confirmar el guardado. Revisá la conexión.',
            );
            if (result) setError(result);
            else {
              onSaved();
              router.replace('/panel/banners?guardado=' + Date.now());
            }
          });
        }}
      >
        <div className="panel-page-heading panel-catalog-heading">
          <div>
            <span>PORTADA</span>
            <h1>{entry ? 'Editar banner' : 'Nuevo banner'}</h1>
            <p>Usá solo la imagen o combiná texto y botones sobre el fondo.</p>
          </div>
          <div className="bn-tools">
            <Link className="panel-catalog-secondary" href="/panel/banners">
              Cancelar
            </Link>
            <button className="panel-catalog-primary" disabled={pending}>
              {pending ? 'Guardando…' : 'Guardar banner'}
            </button>
          </div>
        </div>
        <div className="bn-editor">
          <fieldset disabled={pending} className="bn-settings">
            <section className="panel-category-editor-card panel-category-info-card">
              <h2>Información e imágenes</h2>
              <label>
                <FieldTitle label="Nombre del banner" value={title} limit={200}/>
                <input
                  name="titulo"
                  required
                  minLength={2}
                  maxLength={200}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Ofertas de temporada"
                />
              </label>
              <small>
                Identifica el banner y describe la imagen para lectores de pantalla. No se imprime sobre la
                foto.
              </small>
              <div className="bn-tools">
                <label>
                  Orden
                  <input
                    className="bn-order"
                    type="number"
                    name="orden"
                    required
                    min="0"
                    max="2147483647"
                    defaultValue={entry?.ordenVisualizacion ?? 1}
                  />
                </label>
                <label className="bn-check">
                  <input type="checkbox" name="activo" defaultChecked={entry?.activo ?? true} />
                  Activo en la portada
                </label>
              </div>
              <div className="bn-image-field">
                <label htmlFor="imagen">Escritorio · 1920 × 480 px</label>
                <ImageField
                  name="imagen"
                  media={entry?.imagen}
                  removing={removeWide}
                  setRemoving={setRemoveWide}
                  onPick={(file) => {
                    setWide(file);
                    setMode('desktop');
                  }}
                />
              </div>
              <div className="bn-image-field">
                <label htmlFor="imagenMovil">Móvil · 800 × 1000 px (opcional)</label>
                <ImageField
                  name="imagenMovil"
                  media={entry?.imagenMovil}
                  removing={remove}
                  setRemoving={setRemove}
                  onPick={(file) => {
                    setSmall(file);
                    setMode('mobile');
                  }}
                />
              </div>
              <small>
                JPG, PNG o WebP de hasta 10 MB cada una. Sin versión móvil se recorta el centro de la imagen
                horizontal.
              </small>
            </section>
            <section className="panel-category-editor-card panel-category-info-card">
              <h2>Texto del banner</h2>
              <TextTools runs={d.runs} update={(runs) => patch({ runs })} />
              <TextTools description runs={d.descriptionRuns ?? []} update={(descriptionRuns) => patch({ descriptionRuns })} />
            </section>
            <section className="panel-category-editor-card panel-category-info-card">
              <h2>Enlaces y botones</h2>
              {!d.buttons.length && (
                <label>
                  <FieldTitle label="Enlace de toda la imagen (opcional)" value={href} limit={500}/>
                  <input
                    name="enlaceDestino"
                    maxLength={500}
                    value={href}
                    onChange={(e) => setHref(e.target.value)}
                    placeholder="/productos o https://…"
                  />
                </label>
              )}
              {d.buttons.map((b, i) => (
                <div className="bn-button" key={i}>
                  <div className="bn-tools">
                    <strong>Botón {i + 1}</strong>
                    <button
                      type="button"
                      className="panel-catalog-secondary"
                      onClick={() => patch({ buttons: d.buttons.filter((_, k) => i !== k) })}
                    >
                      Quitar
                    </button>
                  </div>
                  <label>
                    <FieldTitle label="Texto del botón" value={b.label} limit={36}/>
                    <input
                      value={b.label}
                      required
                      maxLength={36}
                      onChange={(e) => button(i, { label: e.target.value })}
                    />
                  </label>
                  <label>
                    <FieldTitle label="Destino" value={b.href} limit={500}/>
                    <input
                      required
                      maxLength={500}
                      placeholder="/productos o https://…"
                      value={b.href}
                      onChange={(e) => button(i, { href: e.target.value })}
                    />
                  </label>
                  <IconField button={b} index={i} update={(value) => button(i, value)} />
                  <div className="bn-tools">
                    <label className="bn-color">
                      Fondo
                      <input type="color" value={b.bg} onChange={(e) => button(i, { bg: e.target.value })} />
                    </label>
                    <label className="bn-color">
                      Texto
                      <input
                        type="color"
                        value={b.color}
                        onChange={(e) => button(i, { color: e.target.value })}
                      />
                    </label>
                  </div>
                </div>
              ))}
              {d.buttons.length < 2 && (
                <button
                  type="button"
                  className="panel-catalog-secondary"
                  onClick={() =>
                    patch({
                      buttons: [
                        ...d.buttons,
                        d.buttons.length
                          ? { icon: 'none', label: 'Más información', href: '/contacto', bg: '#1460ed', color: '#ffffff' }
                          : { icon: 'none', label: 'Ver productos', href: '/productos', bg: '#ffffff', color: '#125ce8' },
                      ],
                    })
                  }
                >
                  ＋ Agregar botón
                </button>
              )}
              <small>Con botones, cada uno usa su propio enlace y la imagen deja de ser clicable.</small>
            </section>
          </fieldset>
          <aside className="panel-category-editor-card bn-preview">
            <div className="bn-tools">
              <h2>Vista previa</h2>
              <div className="bn-toggle">
                {(['desktop', 'tablet', 'mobile'] as const).map((m) => (
                  <button type="button" key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
                    {m === 'desktop' ? 'Escritorio' : m === 'tablet' ? 'Tablet' : 'Móvil'}
                  </button>
                ))}
              </div>
            </div>
            <div className="bn-stage">
              <BannerView slide={slide} preview={mode} />
            </div>
            <small>
              {mode === 'desktop'
                ? 'Formato 4:1 · En tablet se recortan los extremos.'
                : mode === 'tablet'
                  ? 'Formato 3:1 · Usa la imagen y posición de escritorio.'
                  : slide.small
                    ? 'Formato 4:5 · Imagen móvil'
                    : 'Formato 4:5 · Recorte automático'}{' '}
              Reservá la franja inferior para los controles.
            </small>
            <div className="bn-position">
              <div className="bn-grid">
                {positions.map((label, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-label={label}
                    title={label}
                    aria-pressed={d[placement] === i}
                    onClick={() => patch({ [placement]: i })}
                  >
                    <span />
                  </button>
                ))}
              </div>
              <div>
                <strong>Posición en {placement === 'desktop' ? 'escritorio y tablet' : 'móvil'}</strong>
                <p>{positions[d[placement]]}</p>
                <small>
                  {hasContent
                    ? 'El texto y los botones se mueven juntos.'
                    : 'Elegí dónde se ubicarán el texto y los botones si los agregás.'}
                </small>
              </div>
            </div>
            {error && (
              <p role="alert" className="bn-error">
                {error}
              </p>
            )}
          </aside>
        </div>
      </form>
    </div>
  );
}
