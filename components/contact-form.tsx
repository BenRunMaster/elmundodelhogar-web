'use client';

import { FormEvent, useState } from 'react';
import { publicApiBase } from '@/lib/strapi';

type SubmissionState = { kind: 'success' | 'error'; message: string } | null;

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [state, setState] = useState<SubmissionState>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setState(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      nombre: String(values.get('nombre') || '').trim(),
      correo: String(values.get('correo') || '').trim(),
      mensaje: String(values.get('mensaje') || '').trim(),
      website: String(values.get('website') || '').trim(),
    };

    try {
      const response = await fetch(`${publicApiBase}/contacto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: payload }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.error?.message || 'No pudimos enviar tu mensaje. Inténtalo de nuevo.');
      }
      form.reset();
      setState({ kind: 'success', message: 'Tu mensaje se envió correctamente al equipo de El Mundo del Hogar.' });
    } catch (error) {
      setState({ kind: 'error', message: error instanceof Error ? error.message : 'No pudimos enviar tu mensaje. Inténtalo de nuevo.' });
    } finally {
      setSubmitting(false);
    }
  }

  return <form className="contact-form" onSubmit={handleSubmit}>
    <label>Nombre<input name="nombre" type="text" autoComplete="name" placeholder="Tu nombre" minLength={2} maxLength={120} required/></label>
    <label>Correo electrónico<input name="correo" type="email" autoComplete="email" placeholder="tucorreo@ejemplo.com" maxLength={160} required/></label>
    <label>Mensaje<textarea name="mensaje" placeholder="¿En qué podemos ayudarte?" minLength={10} maxLength={5000} rows={5} required/></label>
    <label className="contact-honeypot" aria-hidden="true">Sitio web<input name="website" type="text" tabIndex={-1} autoComplete="off"/></label>
    <button className="contact-submit" type="submit" disabled={submitting}>{submitting ? 'Enviando…' : 'Enviar mensaje'}</button>
    {state && <p className={`contact-feedback ${state.kind}`} role="status" aria-live="polite">{state.message}</p>}
    <p className="form-whatsapp-note">¿Prefieres algo más rápido? <a href="#canales">Escríbenos por WhatsApp</a></p>
  </form>;
}
