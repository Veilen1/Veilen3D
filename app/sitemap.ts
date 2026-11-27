import type { MetadataRoute } from "next"
import { getDatabase } from "@/lib/mongodb"

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://veilen3d.vercel.app"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/login`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${siteUrl}/register`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ]

  let productRoutes: MetadataRoute.Sitemap = []

  try {
    const db = await getDatabase()
    const products = await db
      .collection("products")
      .find({}, { projection: { _id: 1, updatedAt: 1 } })
      .limit(1000)
      .toArray()

    productRoutes = products.map((product) => ({
      url: `${siteUrl}/producto/${product._id.toString()}`,
      lastModified: product.updatedAt instanceof Date ? product.updatedAt : new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    }))
  } catch (error) {
    console.error("Sitemap: could not fetch products", error)
  }

  return [...staticRoutes, ...productRoutes]
}
