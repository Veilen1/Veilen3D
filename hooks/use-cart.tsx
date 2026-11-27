"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Product, CartItem } from "@/types/product"
import { computeTotal, nextQuantity, stockLimitFor } from "@/lib/cart"

interface CartStore {
  items: CartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  total: number
}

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
          const quantityToAdd = nextQuantity(0, quantity, stockLimit)
          if (quantityToAdd <= 0) return

          const nextItems = [...items, { ...product, quantity: quantityToAdd }]
          set({ items: nextItems, total: computeTotal(nextItems) })
          return
        }

        const updatedQuantity = nextQuantity(existingItem.quantity, quantity, stockLimit)
        if (updatedQuantity <= existingItem.quantity) return

        const nextItems = items.map((item) =>
          item._id === product._id ? { ...item, quantity: updatedQuantity } : item,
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
