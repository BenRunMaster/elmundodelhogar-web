'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

type Option = { documentId?: string; nombre?: string };

export function SearchableSelect({ name, label, placeholder, options, defaultValue = '', required = false, onSelect }: {
  name: string;
  label: string;
  placeholder: string;
  options: Option[];
  defaultValue?: string;
  required?: boolean;
  onSelect?: (option: Option | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const initial = options.find((option) => option.documentId === defaultValue);
  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const [query, setQuery] = useState(initial?.nombre || '');
  const [editing, setEditing] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const matches = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return options.filter((option) => !normalized || option.nombre?.toLocaleLowerCase().includes(normalized));
  }, [options, query]);
  const selected = options.find((option) => option.documentId === selectedValue);

  useEffect(() => {
    inputRef.current?.setCustomValidity(required && !selectedValue ? `Seleccioná ${label.toLocaleLowerCase()} de la lista.` : '');
  }, [label, required, selectedValue]);

  function choose(option?: Option) {
    setSelectedValue(option?.documentId || '');
    setQuery(option?.nombre || '');
    onSelect?.(option || null);
    setEditing(false);
    setOpen(false);
    setActive(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.min(index + 1, Math.max(matches.length - 1, 0)));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && open && matches.length) {
      event.preventDefault();
      choose(matches[active]);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      choose(selected);
    }
  }

  return <label className="searchable-select"><span className="searchable-select-label">{label}</span>
    <span className={`searchable-select-control ${open ? 'is-open' : ''}`}>
      <svg className="searchable-select-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>
      <input ref={inputRef} role="combobox" aria-label={label} aria-required={required} aria-autocomplete="list" aria-expanded={open} aria-controls={`${name}-suggestions`} aria-activedescendant={open && matches[active] ? `${name}-option-${active}` : undefined} autoComplete="off" value={query} placeholder={placeholder} required={required} style={{ paddingLeft: 40 }}
        onFocus={(event) => { setOpen(true); if (selectedValue) event.currentTarget.select(); }} onBlur={() => window.setTimeout(() => setOpen(false), 120)} onKeyDown={onKeyDown}
        onChange={(event) => { setQuery(event.target.value); setSelectedValue(''); setEditing(true); setOpen(true); setActive(0); }}/>
      {query ? <button className="searchable-select-clear" type="button" aria-label={`Limpiar ${label}`} onMouseDown={(event) => event.preventDefault()} onClick={() => choose()}>×</button> : <span className="searchable-select-chevron" aria-hidden="true"/>}
    </span>
    <input type="hidden" name={name} value={editing ? '' : selectedValue}/>
    {open && <div className="searchable-select-menu"><p>{query ? `${matches.length} coincidencia${matches.length === 1 ? '' : 's'}` : `Sugerencias · ${options.length}`}</p><ul id={`${name}-suggestions`} role="listbox" aria-label={label}>
      {!required && <li role="option" aria-selected={!selectedValue && !editing} className={!selectedValue && !editing ? 'is-active' : ''} onMouseDown={(event) => event.preventDefault()} onClick={() => choose()}><span>Todas</span>{!selectedValue && !editing && <b>✓</b>}</li>}
      {matches.map((option, index) => <li id={`${name}-option-${index}`} role="option" aria-selected={option.documentId === selectedValue && !editing} className={`${index === active ? 'is-active' : ''} ${option.documentId === selectedValue && !editing ? 'is-selected' : ''}`} key={option.documentId || option.nombre} onMouseDown={(event) => event.preventDefault()} onClick={() => choose(option)}><span>{option.nombre}</span>{option.documentId === selectedValue && !editing && <b>✓</b>}</li>)}
      {!matches.length && <li className="searchable-select-no-results">No hay opciones que coincidan.</li>}
    </ul></div>}
  </label>;
}
