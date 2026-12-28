# Plataforma INGENIX

Sitio web de INGENIX (mantenimiento predictivo y repuestos industriales) con panel de administración.
Basado en la arquitectura de la plataforma Montalvo: **Next.js 16 (App Router) + Supabase (Postgres, Auth, RLS, Storage) + Vercel**.

## Qué incluye
- **Sitio público** con rutas reales y SEO: `/`, `/servicios`, `/servicios/[id]`, `/productos`, `/envios`, `/nosotros`, `/contacto`, `/cotizacion`, sitemap, robots y datos estructurados LocalBusiness.
- **Cotización en línea**: el carrito se guarda en el navegador; al enviar, la solicitud queda registrada en el panel (`/api/cotizaciones`) y luego se ofrece WhatsApp.
- **Panel** (`/admin`): resumen con ventas del mes y embudo, cotizaciones (estados nueva → en proceso → cotizada → vendida / perdida, precios por ítem, IVA 15 %, envío, descuento, envío del resumen por WhatsApp), mensajes, productos y categorías, servicios, tarifas de envío, contenido y contacto, usuarios (roles admin / ventas) y registro de actividad.
- Si Supabase no está configurado, el sitio usa el contenido inicial de `src/lib/semilla.json`.

## Puesta en marcha
1. Crear un proyecto en Supabase y aplicar en orden `supabase/migrations/*.sql`.
2. Copiar `.env.example` a `.env.local` y completar las claves (en Vercel: Settings → Environment Variables).
3. Crear el primer usuario en Supabase → Authentication → Users, y registrarlo como administrador:
   `insert into administradores (id, email, nombre, rol) values ('<uuid>', '<correo>', '<nombre>', 'admin');`
4. `npm install && npm run dev`.

Las fotos son de Pexels (licencia libre) y están en `public/img` en formato WebP.
