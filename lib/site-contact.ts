export const DEFAULT_SITE_CONTACT = {
  nombre: 'El Mundo del Hogar',
  descripcion: 'Estamos para ayudarte. Puedes comunicarte con nosotros a través de nuestros canales de atención o enviarnos un mensaje.',
  textoPrincipal: 'En El Mundo del Hogar nos dedicamos a ofrecer productos de calidad para tu hogar, con las mejores marcas, atención personalizada y precios accesibles.',
  textoSecundario: 'Trabajamos para acompañar a las familias salvadoreñas con soluciones para cada espacio del hogar, brindando atención cercana y personalizada.',
  valores: [
    { titulo: 'Productos de calidad', descripcion: 'Las mejores marcas para tu hogar.' },
    { titulo: 'Variedad en un solo lugar', descripcion: 'Electrodomésticos, muebles, tecnología y más.' },
    { titulo: 'Atención personalizada', descripcion: 'Te acompañamos en cada paso de tu compra.' },
    { titulo: 'Confianza y respaldo', descripcion: 'Comprometidos con tu satisfacción.' },
  ],
  whatsapp: '+503 7854 2203',
  phone: '7854 2203',
  email: 'ventascmh@hotmail.com',
  address: 'Calle Dr. Grimaldi y 8a. Av. Sur No. 34, Usulután, Usulután, El Salvador, CP 3401',
  city: 'Usulután, El Salvador',
  facebookName: 'Facebook',
  facebookUrl: 'https://www.facebook.com/comercialelmundodelhogaronline',
} as const;

export const networks = {
  facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', youtube: 'YouTube', linkedin: 'LinkedIn',
};

export function visibleNetworks(items?: { nombre?: string; url?: string; activo?: boolean }[]) {
  if (!items) return [{ nombre: DEFAULT_SITE_CONTACT.facebookName, url: DEFAULT_SITE_CONTACT.facebookUrl }];
  return items.filter(item => item.activo && item.url && /^https?:\/\//i.test(item.url))
    .map(item => ({ nombre: networks[item.nombre as keyof typeof networks] || item.nombre, url: item.url }));
}
