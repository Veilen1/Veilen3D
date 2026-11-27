import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import { ObjectId } from "mongodb"
import { ChevronRight, Clock, CreditCard, ShieldCheck, Truck } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { ProductGallery } from "@/components/product-gallery"
import { AddToCart } from "@/components/add-to-cart"
import { Badge } from "@/components/ui/badge"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { getDatabase } from "@/lib/mongodb"
import { getCategoryLabel } from "@/lib/categories"
import { isValidImageUrl } from "@/lib/images"
import type { Product } from "@/types/product"

export const revalidate = 60

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://veilen3d.vercel.app"

interface PageProps {
  params: Promise<{ id: string }>
}

const getProduct = cache(async (id: string): Promise<Product | null> => {
  if (!ObjectId.isValid(id)) return null

  try {
    const db = await getDatabase()
    const product = await db.collection("products").findOne({ _id: new ObjectId(id) })
    if (!product) return null

    return { ...product, _id: product._id.toString() } as Product
  } catch (error) {
    console.error("Error fetching product:", error)
    return null
  }
})

async function getRelatedProducts(category: string, excludeId: string): Promise<Product[]> {
  if (!ObjectId.isValid(excludeId)) return []

  try {
    const db = await getDatabase()
    const products = await db
      .collection("products")
      .find({ category, _id: { $ne: new ObjectId(excludeId) } })
      .sort({ featured: -1, createdAt: -1 })
      .limit(4)
      .toArray()

    return products.map((product) => ({ ...product, _id: product._id.toString() })) as Product[]
  } catch (error) {
    console.error("Error fetching related products:", error)
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) {
    return { title: "Producto no encontrado" }
  }

  const image = [...(product.images ?? []), product.image].find(isValidImageUrl)
  const description = product.description.replace(/\s+/g, " ").trim().slice(0, 155)

  return {
    title: product.name,
    description,
    alternates: {
      canonical: `/producto/${product._id}`,
    },
    openGraph: {
      type: "website",
      title: product.name,
      description,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params
  const product = await getProduct(id)

  if (!product) notFound()

  const relatedProducts = await getRelatedProducts(product.category, product._id)
  const images =
    product.images && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : []

  const validImages = images.filter(isValidImageUrl)
  const inStock = product.stock > 0
  const categoryLabel = getCategoryLabel(product.category)
  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round((1 - product.price / product.compareAtPrice) * 100)
      : 0
  const shortCode = product._id.slice(-6).toUpperCase()

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.description,
        image: validImages,
        sku: shortCode,
        category: categoryLabel,
        brand: {
          "@type": "Brand",
          name: "Veilen 3D",
        },
        offers: {
          "@type": "Offer",
          url: `${siteUrl}/producto/${product._id}`,
          priceCurrency: "ARS",
          price: product.price,
          availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          itemCondition: "https://schema.org/NewCondition",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: categoryLabel,
            item: `${siteUrl}/#productos`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name,
            item: `${siteUrl}/producto/${product._id}`,
          },
        ],
      },
    ],
  }

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-6 sm:py-10">
          <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-sm text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-foreground">
              Inicio
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <Link href="/#productos" className="transition-colors hover:text-foreground">
              {categoryLabel}
            </Link>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate text-foreground">{product.name}</span>
          </nav>

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <ProductGallery images={validImages} productName={product.name} />

            <div className="flex flex-col">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{categoryLabel}</Badge>
                {discountPercent > 0 && (
                  <Badge className="bg-accent text-accent-foreground">-{discountPercent}%</Badge>
                )}
                {!inStock && <Badge variant="destructive">Sin stock</Badge>}
              </div>

              <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>

              <div className="mt-4 flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-bold text-accent">
                  ${product.price.toLocaleString("es-AR")}
                </span>
                {product.compareAtPrice && product.compareAtPrice > product.price && (
                  <span className="text-lg text-muted-foreground line-through">
                    ${product.compareAtPrice.toLocaleString("es-AR")}
                  </span>
                )}
              </div>

              <p className="mt-5 whitespace-pre-line text-pretty leading-relaxed text-muted-foreground">
                {product.description}
              </p>

              <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Código {shortCode}
              </p>

              <div className="mt-6">
                <AddToCart product={product} />
              </div>

              <ul className="mt-8 grid gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:grid-cols-2">
                <li className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-accent" aria-hidden="true" />
                  Envíos a todo el país
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                  Impreso a pedido
                </li>
                <li className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-accent" aria-hidden="true" />
                  Pago coordinado por WhatsApp
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                  Consultas y garantía por WhatsApp
                </li>
              </ul>
            </div>
          </div>

          <section className="mt-14 border-t border-border pt-8" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="text-xl font-bold sm:text-2xl">
              Preguntas frecuentes
            </h2>
            <Accordion type="single" collapsible className="mt-4 max-w-3xl">
              <AccordionItem value="pedido">
                <AccordionTrigger>¿Cómo hago el pedido?</AccordionTrigger>
                <AccordionContent>
                  Agregá el producto al carrito y coordinamos el pago y el envío por WhatsApp.
                  También podés consultarnos directo desde esta página.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="envios">
                <AccordionTrigger>¿Hacen envíos?</AccordionTrigger>
                <AccordionContent>
                  Sí, a todo el país. El costo y el medio de envío se coordinan por WhatsApp según
                  tu ubicación.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="personalizado">
                <AccordionTrigger>¿Puedo pedir otro color o modelo?</AccordionTrigger>
                <AccordionContent>
                  Sí. Escribinos por WhatsApp con lo que necesitás y te confirmamos disponibilidad,
                  tiempos y precio.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="tiempos">
                <AccordionTrigger>¿Cuánto tarda?</AccordionTrigger>
                <AccordionContent>
                  Cada pieza se imprime a pedido. El tiempo se confirma al coordinar el pedido,
                  según el modelo y la cantidad.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>

          {relatedProducts.length > 0 && (
            <section className="mt-14 border-t border-border pt-8" aria-labelledby="related-heading">
              <h2 id="related-heading" className="text-xl font-bold sm:text-2xl">
                También te puede interesar
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {relatedProducts.map((related) => (
                  <ProductCard key={related._id} product={related} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
