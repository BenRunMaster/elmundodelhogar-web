'use client';
import { useRef, useState } from 'react';
import type { Run } from '@/lib/banner';

const defaults = { color: '#ffffff', size: 64, bold: true };
function combine(parts: Run[]) {
  const result: Run[] = [];
  for (const part of parts) {
    if (!part.text) continue;
    const last = result.at(-1);
    if (last && last.size === part.size && last.bold === part.bold && last.color === part.color)
      last.text += part.text;
    else result.push({ ...part });
  }
  return result;
}
function slice(runs: Run[], start: number, end: number) {
  let offset = 0;
  return runs
    .map((r) => {
      const text = r.text.slice(Math.max(0, start - offset), Math.max(0, end - offset));
      offset += r.text.length;
      return { ...r, text };
    })
    .filter((r) => r.text);
}

export function FieldTitle({label,value,limit}:{label:string;value:string;limit?:number}) {
  return <span className="bn-field-title">
    {label}
    <small aria-hidden="true" className={limit && value.length >= limit ? 'at-limit' : ''}>
      {limit ? `${value.length} / ${limit}` : `${value.length} caracteres`}
    </small>
  </span>;
}

export function TextTools({ runs, update, description = false }: { description?: boolean; runs: Run[]; update: (runs: Run[]) => void }) {
  const input = useRef<HTMLTextAreaElement>(null);
  const text = runs.map((r) => r.text).join('');
  const [range, setRange] = useState([0, 0]);
  const [initialStyle, setInitialStyle] = useState(description ? { ...defaults, size: 16, bold: false } : defaults);
  const selected = range[0] === range[1] ? runs : slice(runs, range[0], range[1]);
  const weight = selected.length ? selected[0].bold : initialStyle.bold;
  const mixed = selected.some(run => run.bold !== weight);
  function change(next: string) {
    let start = 0,
      end = 0;
    while (start < Math.min(text.length, next.length) && text[start] === next[start]) start++;
    while (
      end < Math.min(text.length, next.length) - start &&
      text[text.length - end - 1] === next[next.length - end - 1]
    )
      end++;
    const before = slice(runs, 0, start);
    const source = before.at(-1) || runs[0] || initialStyle;
    update(
      combine([
        ...before,
        { ...source, text: next.slice(start, next.length - end) },
        ...slice(runs, text.length - end, text.length),
      ]),
    );
  }
  function apply(style: Partial<Omit<Run, 'text'>>) {
    if (!text) {
      setInitialStyle(previous => ({ ...previous, ...style }));
      return;
    }
    const el = input.current!;
    let a = el.selectionStart,
      b = el.selectionEnd;
    if (a === b) {
      a = 0;
      b = text.length;
    }
    const selection = slice(runs, a, b);
    update(
      combine([
        ...slice(runs, 0, a),
        ...selection.map((r) => ({ ...r, ...style })),
        ...slice(runs, b, text.length),
      ]),
    );
    el.setSelectionRange(a, b);
    setRange([a,b]);
  }
  return (
    <div className="bn-text">
      <label>
        <FieldTitle label={description ? "Descripción (opcional)" : "Texto sobre la imagen"} value={text} limit={400}/>
        <textarea
          ref={input}
          maxLength={400}
          value={text}
          placeholder={description ? "Escribí una descripción" : "Escribí un título o dejalo vacío para mostrar solo la imagen"}
          onChange={(e) => change(e.target.value)}
          onSelect={({currentTarget}) => setRange([currentTarget.selectionStart, currentTarget.selectionEnd])}
        />
      </label>
      <div className="bn-tools">
        <div className="bn-toggle" role="group" aria-label={description ? "Grosor de la descripción" : "Grosor del título"}>
          <button type="button" style={{fontWeight:400}} aria-pressed={!mixed && !weight}
            onClick={() => apply({ bold: false })}>Normal</button>
          <button type="button" style={{fontWeight:800}} aria-pressed={!mixed && weight}
            onClick={() => apply({ bold: true })}>Negrita</button>
        </div>
        {!description && <select
          aria-label="Tamaño de texto"
          value=""
          onChange={(e) => apply({ size: Number(e.target.value) })}
        >
          <option value="" disabled>
            Tamaño
          </option>
          {[16, 22, 32, 48, 64, 80].map((n) => (
            <option value={n} key={n}>
              {n} px
            </option>
          ))}
        </select>}
        <label className="bn-color">
          Color
          <input type="color" value={selected[0]?.color ?? initialStyle.color} onChange={(e) => apply({ color: e.target.value })} />
        </label>
        {['#ffffff', '#ffd84d', '#101c35', '#1260f5', '#ff4343'].map((c) => (
          <button
            key={c}
            className="bn-swatch"
            type="button"
            aria-label={'Aplicar ' + c}
            style={{ backgroundColor: c }}
            onClick={() => apply({ color: c })}
          />
        ))}
      </div>
      <small>
        Seleccioná palabras para darles formato. Sin selección, el cambio se aplica a todo el texto.
      </small>
    </div>
  );
}
