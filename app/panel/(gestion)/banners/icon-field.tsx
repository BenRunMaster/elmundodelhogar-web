'use client';

import { useState } from 'react';
import { BannerIcon } from '@/components/banner-icon';
import { bannerIcons, iconFor, type ButtonSpec } from '@/lib/banner';

// Store a small, transparent bitmap with the button, never raw SVG markup.
async function readIcon(file: File) {
  if (!/\.(png|svg)$/i.test(file.name) || file.size > 2 * 1024 * 1024)
    throw new Error('Elegí un archivo PNG o SVG de hasta 2 MB.');
  const png = /\.png$/i.test(file.name);
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (png && bytes.join(',') !== '137,80,78,71,13,10,26,10')
    throw new Error('El archivo no es un PNG válido.');
  const url = URL.createObjectURL(file.slice(0, file.size, png ? 'image/png' : 'image/svg+xml'));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const scale = 96 / Math.max(img.naturalWidth, img.naturalHeight);
    const w = img.naturalWidth * scale,
      h = img.naturalHeight * scale;
    canvas.getContext('2d')!.drawImage(img, (96 - w) / 2, (96 - h) / 2, w, h);
    return { name: file.name, src: canvas.toDataURL('image/png') };
  } catch {
    throw new Error('No se pudo leer el ícono. Probá con otro PNG o SVG.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function IconField({
  button,
  index,
  update,
}: {
  button: ButtonSpec;
  index: number;
  update: (patch: Partial<ButtonSpec>) => void;
}) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const name = iconFor(button);
  const hasIcon = !!button.iconFile || name !== 'none';
  const label = 'Ícono del botón ' + (index + 1);
  return (
    <div className="bn-icons">
      <span>{label} (opcional)</span>
      <div className="bn-file">
        <input
          type="file"
          aria-label={label}
          accept=".png,.svg,image/png,image/svg+xml"
          onChange={async (e) => {
            const input = e.currentTarget;
            const file = input.files?.[0];
            if (!file || busy) return;
            input.value = '';
            input.setCustomValidity('Esperá a que termine de cargar el ícono.');
            setError('');
            setBusy(true);
            try {
              const iconFile = await readIcon(file);
              if (input.isConnected) update({ icon: 'none', iconFile });
            } catch (err) {
              setError((err as Error).message);
            } finally {
              input.setCustomValidity('');
              setBusy(false);
            }
          }}
        />
        <span>{busy ? 'Cargando…' : hasIcon ? 'Cambiar' : 'Elegir archivo'}</span>
        {hasIcon && (
          <span className="bn-icon-sample" style={{ backgroundColor: button.bg, color: button.color }}>
            <BannerIcon name={name} file={button.iconFile} />
          </span>
        )}
        <span aria-live="polite">{button.iconFile?.name || bannerIcons[name]}</span>
        {hasIcon && (
          <button
            type="button"
            className="bn-clear"
            aria-label={'Quitar ícono del botón ' + (index + 1)}
            disabled={busy}
            onClick={() => {
              setError('');
              update({ icon: 'none', iconFile: undefined });
            }}
          >
            ×
          </button>
        )}
      </div>
      <small>PNG o SVG de hasta 2 MB. Se conservan los colores del archivo.</small>
      {error && (
        <span role="alert" className="bn-error">
          {error}
        </span>
      )}

      <div className="bn-toggle" role="group" aria-label={'Posición del ícono ' + (index + 1)}>
        <button
          type="button"
          aria-pressed={button.iconPosition !== 'after'}
          onClick={() => update({ iconPosition: 'before' })}
        >
          Antes del texto
        </button>
        <button
          type="button"
          aria-pressed={button.iconPosition === 'after'}
          onClick={() => update({ iconPosition: 'after' })}
        >
          Después del texto
        </button>
      </div>
    </div>
  );
}
