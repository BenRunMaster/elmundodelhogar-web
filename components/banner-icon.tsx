import Image from 'next/image';
import type { BannerIconName, ButtonSpec } from '@/lib/banner';
import { WhatsappIcon } from './whatsapp-icon';

const paths = {
  cart: 'M2 3h3l3 13h11l3-10H6 M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  bag: 'M4 7h16l1 14H3L4 7Z M8 10V6a4 4 0 0 1 8 0v4',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  tag: 'M3 3h9l10 10-9 9L3 12Z M9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  phone: 'M4 3h4l2 5-3 2c1 3 4 6 7 7l2-3 5 2v4c0 1-1 2-3 2C10 21 3 14 2 6Q2 3 4 3Z',
  mail: 'M2 5h20v14H2Z M2 6l10 7L22 6',
};

export function BannerIcon({ name, file }: { name: BannerIconName; file?: ButtonSpec['iconFile'] }) {
  if (file?.src?.startsWith('data:image/png;base64,')) {
    return <Image src={file.src} unoptimized alt="" className="bn-custom-icon" width={96} height={96} />;
  }
  if (name === 'whatsapp') return <WhatsappIcon />;
  if (name === 'none' || !Object.hasOwn(paths, name)) return null;
  return <svg viewBox="0 0 24 24" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>;
}
