import { imageUrl, type Banner } from './strapi';

export type Run = { text: string; color: string; size: number; bold: boolean };
export const bannerIcons = {
  none: 'Sin ícono', whatsapp: 'WhatsApp', cart: 'Carrito', bag: 'Bolsa',
  arrow: 'Flecha', tag: 'Oferta', pin: 'Ubicación', phone: 'Teléfono', mail: 'Correo',
} as const;
export type BannerIconName = keyof typeof bannerIcons;
export type ButtonSpec = {
  label: string; href: string; bg: string; color: string;
  icon?: BannerIconName; iconPosition?: 'before' | 'after';
  iconFile?: { name: string; src: string };
};
export function iconFor(button: ButtonSpec): BannerIconName {
  return button.icon ?? (button.href.startsWith('https://wa.me/') ? 'whatsapp' : 'none');
}
export type Design = { classic?: boolean; descriptionRuns?: Run[]; runs: Run[]; buttons: ButtonSpec[]; desktop: number; mobile: number; shade: number };
export type Slide = { title: string; wide: string; small: string; href: string; design: Design };

export function safeLink(value: string | undefined | null) {
  const url = value?.trim() || '';
  if (/[\s\\]/.test(url)) return '';
  if (/^\/(?!\/)|^#.+/.test(url)) return url;
  try {
    const parsed = new URL(url);
    if (/^https?:$/.test(parsed.protocol) && !parsed.username && !parsed.password) return url;
  } catch {}
  return '';
}
export const initialDesign: Design = { runs: [], buttons: [], desktop: 3, mobile: 1, shade: 0 };
export function toSlide(item: Banner): Slide {
  const design = item.diseno ?? {
    ...initialDesign,
    shade: 30,
    runs: [
      { text: item.titulo, color: '#ffffff', size: 64, bold: true },
      ...(item.descripcion
        ? [{ text: '\n' + item.descripcion, color: '#ffffff', size: 22, bold: false }]
        : []),
    ],
  };
  return {
    title: item.titulo,
    wide: imageUrl(item.imagen) || '',
    small: imageUrl(item.imagenMovil) || '',
    href: safeLink(item.enlaceDestino),
    design: {
      ...design,
      descriptionRuns: item.diseno && item.descripcion
        ? item.diseno.descriptionRuns?.map(r => r.text).join('') === item.descripcion
          ? item.diseno.descriptionRuns
          : [{text: item.descripcion, color: '#ffffff', bold: false, size: 16}]
        : [],
    },
  };
}
