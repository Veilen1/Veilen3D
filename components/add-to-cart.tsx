"use client"

import { useState } from "react"
import { MessageCircle, Minus, Plus, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/hooks/use-cart"
import { useToast } from "@/hooks/use-toast"
import type { Product } from "@/types/product"

export function AddToCart({ product }: { product: Product }) {
  const { addItem, items } = useCart()
  const { toast } = useToast()
  const [quantity, setQuantity] = useState(1)

  const inCart = items.find((item) => item._id === product._id)?.quantity ?? 0
  const stock = Math.max(0, product.stock ?? 0)
  const remaining = Math.max(0, stock - inCart)
  const canAdd = remaining > 0
  const maxSelectable = Math.max(1, remaining)

  const whatsappMessage = `Hola, quiero consultar por ${product.name} ($${product.price.toLocaleString("es-AR")}). ¿Está disponible?`
  const whatsappUrl = `https://wa.me/5492216387312?text=${encodeURIComponent(whatsappMessage)}`

  const handleAdd = () => {
    if (!canAdd) return

    addItem(product, quantity)
    toast({
      title: "Agregado al carrito",
      description: `${quantity} × ${product.name}`,
      duration: 2000,
    })
    setQuantity(1)
  }

  return (
    <div className="flex flex-col gap-3">
      {canAdd ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex items-center justify-between rounded-md border sm:w-32">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              aria-label="Quitar una unidad"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>

            <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {quantity}
            </span>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-11 w-11"
              aria-label="Agregar una unidad"
              onClick={() => setQuantity((current) => Math.min(maxSelectable, current + 1))}
              disabled={quantity >= maxSelectable}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <Button onClick={handleAdd} className="h-11 flex-1 text-sm font-semibold">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Agregar al carrito
          </Button>
        </div>
      ) : (
        <Button disabled variant="secondary" className="h-11">
          Sin stock
        </Button>
      )}

      <p className="text-xs text-muted-foreground">
        {stock === 0
          ? "Sin stock por el momento. Escribinos y te avisamos cuando vuelva."
          : remaining <= 3
            ? `Últimas ${remaining} unidades disponibles.`
            : `Stock disponible: ${stock}.`}
      </p>

      <Button asChild variant="outline" className="h-11">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="mr-2 h-4 w-4" />
          Consultar por WhatsApp
        </a>
      </Button>
    </div>
  )
}
