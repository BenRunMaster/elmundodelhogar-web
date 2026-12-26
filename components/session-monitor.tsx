'use client';

import { useEffect } from 'react';
import Swal from 'sweetalert2';
import { logoutAction } from '@/app/panel/actions';

const WARNING = 2 * 60_000;
const SYNC = 30_000;

export function SessionMonitor() {
  useEffect(() => {
    let closed = false,
      busy = false,
      id = '',
      remember = false,
      warning = false;
    let deadline = Infinity,
      renewAt = Infinity,
      activity = Date.now(),
      lastSync = 0,
      retry = 0;
    const channel = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('panel-session');
    function dismiss() {
      if (warning) {
        warning = false;
        Swal.close();
      }
    }
    function exit() {
      closed = true;
      dismiss();
      window.location.replace('/panel/login');
    }
    function apply(data: { id: string; deadline: number; remember: boolean; renewAt: number }) {
      if (id && id !== data.id) {
        exit();
        return;
      }
      id = data.id;
      remember = data.remember;
      deadline = data.deadline;
      renewAt = data.renewAt;
      if (deadline - Date.now() > WARNING) dismiss();
    }
    if (channel)
      channel.onmessage = (e) => {
        if (e.data.id === id) apply(e.data);
      };
    async function sync() {
      if (closed || busy) return;
      busy = true;
      const stamp = activity;
      try {
        const response = await fetch('/panel/sesion', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Panel-Session': '1' },
          body: JSON.stringify({ id, age: stamp ? Math.max(0, Date.now() - stamp) : null }),
          signal: AbortSignal.timeout(12000),
        });
        if (closed) return;
        if (response.status === 401 || response.status === 409) {
          exit();
          return;
        }
        if (!response.ok) throw new Error();
        const data = await response.json();
        if (closed) return;
        if (stamp === activity) activity = 0;
        lastSync = Date.now();
        retry = 0;
        const state = {
          id: data.id,
          remember: data.remember,
          deadline: lastSync + data.remaining,
          renewAt: lastSync + data.refreshIn,
        };
        apply(state);
        channel?.postMessage(state);
      } catch {
        retry = Date.now() + 10000;
      } finally {
        busy = false;
      }
    }
    function warn() {
      if (warning || Swal.isVisible()) return;
      warning = true;
      void Swal.fire({
        title: 'Tu sesión está por vencer',
        icon: 'warning',
        text: '¿Querés seguir trabajando?',
        confirmButtonText: 'Continuar sesión',
        cancelButtonText: 'Cerrar sesión',
        showCancelButton: true,
        allowOutsideClick: false,
        allowEscapeKey: false,
        customClass: { popup: 'panel-swal-popup' },
      }).then((result) => {
        if (!warning || closed) return;
        warning = false;
        if (result.isConfirmed) {
          activity = Date.now();
          void sync();
        } else if (result.dismiss === Swal.DismissReason.cancel) {
          closed = true;
          void logoutAction();
        }
      });
    }
    function tick() {
      const now = Date.now();
      if (closed || busy || now < retry) return;
      if (now >= deadline) {
        void sync();
        return;
      }
      if (document.hidden) return;
      if (!remember && deadline - now <= WARNING && !activity) {
        if (now - lastSync > SYNC) {
          void sync();
          return;
        }
        warn();
        if (warning) {
          const left = Math.ceil((deadline - now) / 1000);
          const text = Swal.getHtmlContainer();
          if (text)
            text.textContent =
              'Por inactividad, la sesión se cerrará en ' +
              Math.floor(left / 60) +
              ':' +
              String(left % 60).padStart(2, '0') +
              '. ¿Querés seguir trabajando?';
        }
        return;
      }
      if (now >= renewAt || (activity && now - lastSync >= SYNC)) void sync();
    }
    function record(event: Event) {
      if (event.isTrusted && !warning && !remember && !document.hidden && Date.now() < deadline)
        activity = Date.now();
    }
    function visibility() {
      if (!document.hidden || activity) void sync();
    }
    const events = ['keydown', 'pointerdown', 'pointermove', 'wheel', 'input', 'touchstart'];
    for (const event of events) window.addEventListener(event, record, { passive: true });
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pageshow', visibility);
    const timer = setInterval(tick, 1000);
    void sync();
    return () => {
      closed = true;
      clearInterval(timer);
      dismiss();
      channel?.close();
      for (const event of events) window.removeEventListener(event, record);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pageshow', visibility);
    };
  }, []);
  return null;
}
