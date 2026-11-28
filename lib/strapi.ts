export type Media = { url?: string | null; alternativeText?: string | null; data?: Media | null } | null;
export type Relation<T> = T | { data?: T | null } | null;
export type Category = { documentId?: string; nombre?: string; descripcion?: string; iconoImagen?: Relation<Media> };
export type Brand = { documentId?: string; nombre?: string; logo?: Relation<Media> };
export type Product = { documentId?: string; nombre?: string; categoria?: Relation<Category>; marca?: Relation<Brand>; imagenPrincipal?: Relation<Media> };
export type Banner = { titulo?: string; imagen?: Relation<Media>; enlaceDestino?: string };
export type Branch = { documentId?: string; nombre?: string; ciudad?: string; direccion?: string; latitud?: number; longitud?: number; diasAtencion?: string; horaApertura?: string; horaCierre?: string };
export type Business = { nombre?: string; direccion?: string; descripcion?: string; telefono?: string; correoContacto?: string; horarioAtencion?: string; whatsapp?: string; textoPrincipal?: string; textoSecundario?: string; redesSociales?: { nombre?: string; url?: string; activo?: boolean }[] };
export type HomeData = { banners: Banner[]; categorias: Category[]; productos: Product[]; marcas: Brand[]; sucursales: Branch[] };

const apiBase = (process.env.STRAPI_API_URL || 'http://localhost:1337/api').replace(/\/+$/, '');

async function request<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiBase}${path}`, { cache: 'no-store' });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch { return null; }
}

export async function loadHome() {
  const [homeResponse, businessResponse] = await Promise.all([
    request<{ data?: Partial<HomeData> }>('/public/inicio?limiteBanners=5&limiteCategorias=6&limiteProductos=4&limiteMarcas=6&limiteSucursales=3'),
    request<{ data?: Business }>('/negocio'),
  ]);
  const data = homeResponse?.data || {};
  return {
    home: {
      banners: data.banners || [], categorias: data.categorias || [], productos: data.productos || [],
      marcas: data.marcas || [], sucursales: data.sucursales || [],
    } satisfies HomeData,
    business: businessResponse?.data || null,
  };
}

export function unwrap<T>(value: Relation<T> | Media | undefined): T | null {
  if (!value || typeof value !== 'object') return null;
  if ('data' in value) return (value.data as T | null | undefined) || null;
  return value as T;
}

export function imageUrl(value: Relation<Media> | undefined) {
  const media = unwrap<Media>(value);
  if (!media?.url) return null;
  try { return new URL(media.url, new URL(apiBase).origin).toString(); } catch { return null; }
}

export function whatsappUrl(phone?: string) {
  const number = phone?.replace(/\D/g, '');
  return number ? `https://wa.me/${number}` : null;
}
