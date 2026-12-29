/** Direcciones públicas compartidas por servidor y navegador. */
export const urlProducto = (p: { categoria_id: string; slug?: string; id: string }) => `/productos/${p.categoria_id}/${p.slug ?? p.id}`;
export const urlCategoria = (id: string) => `/productos/${id}`;
export const urlLinea = (id: string) => `/productos/linea/${id}`;
