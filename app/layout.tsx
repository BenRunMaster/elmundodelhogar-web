import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'El Mundo del Hogar',
  description: 'Electrodomésticos, muebles y artículos para tu hogar.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return <html lang="es-SV"><body>{children}</body></html>;
}