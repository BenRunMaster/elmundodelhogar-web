export type Media = { name?: string; url?: string | null; alternativeText?: string | null; data?: Media | null } | null;
export type Relation<T> = T | { data?: T | null } | null;
export type Category = { documentId?: string; nombre?: string; descripcion?: string; icono?: string; iconoImagen?: Relation<Media> };
export type Brand = { documentId?: string; nombre?: string; logo?: Relation<Media> };
export type DescriptionBlock = { type?: string; children?: { text?: string }[] };
export type Product = { documentId?: string; nombre?: string; codigoInterno?: string; descripcion?: DescriptionBlock[]; caracteristicas?: { nombre?: string; valor?: string }[]; categoria?: Relation<Category>; marca?: Relation<Brand>; imagenPrincipal?: Relation<Media>; galeria?: Relation<Media>[] | { data?: Media[] }; precio?: number | string; mostrarPrecio?: boolean; disponibilidad?: 'Disponible' | 'Consultar en tienda'; activo?: boolean; destacado?: boolean };
export type Banner = { documentId:string; titulo:string; descripcion?: string; imagen?: Relation<Media>; imagenMovil?: Relation<Media>; enlaceDestino?: string; ordenVisualizacion:number;activo:boolean; diseno?: import('./banner').Design };
export type Branch = { documentId?: string; nombre?: string; ciudad?: string; telefono?: string; direccion?: string; googleMapsUrl?: string | null; diasAtencion?: string; horaApertura?: string; horaCierre?: string; orden?: number; imagen?: Relation<Media> };
export type Business = { ciudad?: string; valores?: { titulo: string; descripcion: string }[]; nombre?: string; logo?: Relation<Media>; textoPrincipal?: string; textoSecundario?: string; direccion?: string; descripcion?: string; telefono?: string; correoContacto?: string; whatsapp?: string; redesSociales?: { nombre?: string; url?: string; activo?: boolean }[] };
export type HomeData = { banners: Banner[]; categorias: Category[]; productos: Product[]; marcas: Brand[]; sucursales: Branch[] };
export type CatalogResult = { productos: Product[]; categorias: Category[]; marcas: Brand[]; pagination: { page: number; pageSize: number; pageCount: number; total: number } };

const apiBase = (process.env.STRAPI_API_URL || 'http://localhost:1337/api').replace(/\/+$/, '');

async function request<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${apiBase}${path}`, { cache: 'no-store' });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch { return null; }
}

export async function loadHome() {
  const [homeResponse, businessResponse, categoriesResponse, brandsResponse] = await Promise.all([
    request<{ data?: Partial<HomeData> }>('/public/inicio?limiteBanners=20&limiteCategorias=20&limiteProductos=20&limiteMarcas=6&limiteSucursales=3'),
    request<{ data?: Business }>('/negocio'),
    request<{ data?: Category[] }>('/categorias?pagination[pageSize]=100&sort=nombre:asc&populate[iconoImagen]=true'),
    request<{ data?: Brand[] }>('/marcas?pagination[pageSize]=100&sort=nombre:asc'),
  ]);
  const data = homeResponse?.data || {};
  return {
    home: {
      banners: data.banners || [], categorias: categoriesResponse?.data || data.categorias || [], productos: data.productos || [],
      marcas: brandsResponse?.data || data.marcas || [], sucursales: data.sucursales || [],
    } satisfies HomeData,
    business: businessResponse?.data || null,
  };
}

export const publicApiBase = (process.env.NEXT_PUBLIC_STRAPI_API_URL || process.env.STRAPI_API_URL || 'http://localhost:1337/api').replace(/\/+$/, '');

export async function loadContactContent() {
  const [businessResponse, branchesResponse] = await Promise.all([
    request<{ data?: Business }>('/negocio'),
    request<{ data?: Branch[] }>('/sucursales?pagination[pageSize]=100&populate[imagen]=true'),
  ]);
  return { business: businessResponse?.data || null, branches: branchesResponse?.data || [] };
}
export async function loadProduct(documentId: string): Promise<Product | null> {
  const response = await request<{ data?: Product }>(`/productos/${encodeURIComponent(documentId)}?populate[categoria]=true&populate[marca]=true&populate[imagenPrincipal]=true&populate[galeria]=true&populate[caracteristicas]=true`);
  return response?.data || null;
}
export async function loadCatalog(params: { q?: string; categoria?: string; marca?: string; sort?: string; page?: number } = {}): Promise<CatalogResult> {
  const query = new URLSearchParams();
  const term = params.q?.trim();
  if (term) {
    query.set('filters[$or][0][nombre][$containsi]', term);
    query.set('filters[$or][1][codigoInterno][$containsi]', term);
  }
  if (params.categoria) query.set('filters[categoria][documentId][$eq]', params.categoria);
  if (params.marca) query.set('filters[marca][documentId][$eq]', params.marca);
  query.set('sort', params.sort || 'nombre:asc');
  query.set('pagination[page]', String(params.page || 1));
  query.set('pagination[pageSize]', '12');
  query.set('populate[categoria]', 'true');
  query.set('populate[marca]', 'true');
  query.set('populate[imagenPrincipal]', 'true');
  const [productsResponse, categoriesResponse, brandsResponse] = await Promise.all([
    request<{ data?: Product[]; meta?: { pagination?: CatalogResult['pagination'] } }>(`/productos?${query.toString()}`),
    request<{ data?: Category[] }>('/categorias?pagination[pageSize]=100&populate[iconoImagen]=true'),
    request<{ data?: Brand[] }>('/marcas?pagination[pageSize]=100&populate[logo]=true'),
  ]);
  return {
    productos: productsResponse?.data || [],
    categorias: categoriesResponse?.data || [],
    marcas: brandsResponse?.data || [],
    pagination: productsResponse?.meta?.pagination || { page: 1, pageSize: 12, pageCount: 0, total: 0 },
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
