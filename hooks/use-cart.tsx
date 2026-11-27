"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product, CartItem } from "@/types/product"

interface CartStore {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  total: number
}

const computeTotal = (items: CartItem[]) =>
  items.reduce((sum, item) => sum + item.price * item.quantity, 0)

const stockLimitFor = (product: Product) =>
  typeof product.stock === "number" ? Math.max(0, product.stock) : Number.POSITIVE_INFINITY

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,

      addItem: (product, quantity = 1) => {
        const items = get().items
        const existingItem = items.find((item) => item._id === product._id)
        const stockLimit = stockLimitFor(product)

        if (!existingItem) {
          const nextQuantity = Math.min(quantity, stockLimit)
          if (nextQuantity <= 0) return

          const nextItems = [...items, { ...product, quantity: nextQuantity }]
          set({ items: nextItems, total: computeTotal(nextItems) })
          return
        }

        const nextQuantity = Math.min(existingItem.quantity + quantity, stockLimit)
        if (nextQuantity <= existingItem.quantity) return

        const nextItems = items.map((item) =>
          item._id === product._id ? { ...item, quantity: nextQuantity } : item,
        )
        set({ items: nextItems, total: computeTotal(nextItems) })
      },

      removeItem: (productId) => {
        const nextItems = get().items.filter((item) => item._id !== productId)
        set({ items: nextItems, total: computeTotal(nextItems) })
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) return

        const nextItems = get().items.map((item) => {
          if (item._id !== productId) return item
          const limit = stockLimitFor(item)
          return { ...item, quantity: Math.min(quantity, limit) }
        })

        set({ items: nextItems, total: computeTotal(nextItems) })
      },

      clearCart: () => {
        set({ items: [], total: 0 })
      },
    }),
    {
      name: "cart-storage",
    },
  ),
)
