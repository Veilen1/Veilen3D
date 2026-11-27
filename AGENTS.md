# AGENTS.md — Veilen 3D

Guía para agentes que trabajen en este repositorio. Es un ecommerce real: priorizá claridad,
confiabilidad y conversión por encima de la cantidad de features.

## Contexto

Tienda online de impresiones 3D (miniaturas, accesorios TCG, fichas RPG, decoraciones y
personalizados). Los pedidos se cierran por **WhatsApp**; no hay pago online ni checkout con
tarjeta. El dueño es Valentín García Devrient (La Plata, Argentina).

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 + shadcn/ui + lucide-react
- Zustand con `persist` para el carrito (localStorage)
- MongoDB (driver oficial, sin ORM)
- Auth propia con JWT (`jose`) + bcrypt; emails con Resend/Nodemailer
- Vercel (deploy) + `@vercel/analytics`

## Comandos

```bash
npm run dev     # desarrollo
npm run build   # build de producción (debe pasar antes de cualquier PR)
npm start       # servir el build
npm run lint    # OJO: hoy está roto, eslint no está instalado
```

No hay tests automatizados todavía. Si agregás lógica de negocio (stock, precios, cupones),
sumá tests y el script `npm test`.

## Arquitectura

- `app/page.tsx`: home, server component. Lee productos de Mongo con ISR (`revalidate = 60`).
- `app/producto/[id]`: ficha de producto (server) + `AddToCart` (client).
- `app/api/*`: route handlers. `app/api/products/[id]` debe devolver **un** producto.
- `components/`: UI. `components/ui/*` es shadcn: no reescribir salvo necesidad.
- `hooks/use-cart.tsx`: store del carrito. Es la única fuente de verdad del carrito.
- `lib/mongodb.ts`: conexión cacheada para serverless. No crear clientes nuevos.
- `lib/categories.ts`: categorías y labels. No hardcodear categorías en componentes.
- `types/product.ts`: contrato de producto.

## Convenciones

- Server components por defecto; `"use client"` solo cuando hay estado, eventos o APIs del browser.
- Fechas y datos de Mongo se serializan con `_id: p._id.toString()` antes de pasarlos a client components.
- Precios en ARS con `toLocaleString("es-AR")`.
- Textos de UI en español rioplatense, claros y concretos. Sin promesas que no se cumplan.
- Componentes accesibles: HTML semántico, `aria-label` en botones con solo ícono,
  foco visible, navegación por teclado.
- Imágenes con `next/image`, `alt` descriptivo y `sizes` cuando corresponda.

## Calidad y verificación

Antes de dar una tarea por terminada:

1. `npm run build` pasa.
2. No se agregaron `console.log` en producción.
3. Las rutas nuevas tienen `metadata` (title/description) y, si son productos, JSON-LD.
4. Se probó el flujo en mobile (390px) y desktop.
5. No se rompió el carrito (agregar, cambiar cantidad, quitar, persistencia).

## Reglas de ecommerce

- La ficha de producto es obligatoria y debe mostrar: nombre, imágenes, precio, precio anterior
  (si existe), categoría, descripción, stock y CTA.
- El stock se respeta: no permitir agregar más unidades que las disponibles.
- No mostrar mensajes técnicos al usuario (nunca "verificá tu conexión a MongoDB").
- Toda página de producto debe ser indexable: metadata propia, canonical y en el sitemap.
- El flujo de compra es por WhatsApp: el mensaje debe incluir cantidades, subtotales y total.
- No inventar reseñas, descuentos ni stock. Si falta el dato, no se muestra.

## Seguridad

- Nunca commitear `.env.local` ni exponer `MONGODB_URI`, `JWT_SECRET`, credenciales de email.
- Validar `ObjectId` antes de consultar por `_id`.
- `next.config.mjs` hoy permite imágenes de cualquier host (`"**"`): si se toca, restringir a
  los hosts reales de las imágenes.
- `typescript.ignoreBuildErrors` está en `true`: deuda técnica. No agregar errores nuevos y,
  cuando se pueda, apagarlo y corregir.

## ECC (skills y agentes)

Las skills de ECC están instaladas globalmente y conviene usarlas en este orden:

- `product-lens`: antes de agregar una feature, validar el "por qué" y el journey.
- `click-path-audit`: para bugs de botones/estado (carrito, filtros, cantidades).
- `seo`: metadata, JSON-LD, sitemap, Core Web Vitals.
- `frontend-a11y`: formularios, diálogos, foco, teclado.
- `react-patterns` y `nextjs-turbopack`: implementación.
- `security-review`: auth, API routes, input, secretos.
- `verification-loop`: cierre de tarea (build, lint, tests, diff).

Agentes de revisión (prompts en `.ecc/agents/`): `code-reviewer`, `security-reviewer`,
`performance-optimizer`.

Origen: ECC (`https://github.com/affaan-m/ECC`, MIT, commit `4adeee6`). Ver `.ecc/README.md`.

## Deuda técnica conocida

- No hay ficha de producto (se está agregando).
- No hay tests ni `npm test`.
- `npm run lint` no funciona: falta `eslint` y configuración.
- `typescript.ignoreBuildErrors: true`.
- `images.remotePatterns` acepta cualquier host.
- Sin `not-found` personalizado para productos.
- El sitemap no incluía productos (se está corrigiendo).

## No hacer

- No reescribir el flujo de WhatsApp a un checkout con tarjeta sin pedido explícito.
- No cambiar el diseño global ni la paleta sin aprobación.
- No tocar `scripts/seed-*` ni la base de producción sin confirmación.
- No agregar dependencias pesadas para resolver algo que se hace con CSS o React.
