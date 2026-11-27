import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"

export const dynamic = "force-dynamic"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params

  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
  }

  try {
    const db = await getDatabase()
    const product = await db.collection("products").findOne({ _id: new ObjectId(id) })

    if (!product) {
      return NextResponse.json({ error: "Producto no encontrado" }, { status: 404 })
    }

    return NextResponse.json(
      { ...product, _id: product._id.toString() },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      },
    )
  } catch (error) {
    console.error("[API] Error fetching product:", error)
    return NextResponse.json({ error: "Error al cargar el producto" }, { status: 500 })
  }
}
