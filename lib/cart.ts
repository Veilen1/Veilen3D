import type { CartItem, Product } from "../types/product"

/** Total del carrito en ARS. */
export function computeTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
}

/**
 * Límite de unidades para un producto.
 * Si el producto no informa stock, no se limita.
 */
export function stockLimitFor(product: Pick<Product, "stock">): number {
  return typeof product.stock === "number" ? Math.max(0, product.stock) : Number.POSITIVE_INFINITY
}

/** Cantidad resultante al sumar unidades, sin superar el límite. */
export function nextQuantity(current: number, add: number, limit: number): number {
  if (add <= 0) return current
  return Math.min(current + add, limit)
}
