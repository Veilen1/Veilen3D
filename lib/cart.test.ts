import { describe, expect, it } from "vitest"
import { computeTotal, nextQuantity, stockLimitFor } from "./cart"
import type { CartItem, Product } from "../types/product"

const cartItem = (price: number, quantity: number): CartItem =>
  ({ price, quantity }) as CartItem

const product = (stock: number): Product => ({ stock }) as Product

describe("computeTotal", () => {
  it("suma precio por cantidad de todos los ítems", () => {
    expect(computeTotal([cartItem(1000, 2), cartItem(2500, 1)])).toBe(4500)
  })

  it("devuelve 0 con carrito vacío", () => {
    expect(computeTotal([])).toBe(0)
  })
})

describe("stockLimitFor", () => {
  it("usa el stock informado", () => {
    expect(stockLimitFor(product(5))).toBe(5)
  })

  it("no limita si no hay stock informado", () => {
    expect(stockLimitFor(product(undefined as unknown as number))).toBe(Number.POSITIVE_INFINITY)
  })

  it("nunca devuelve un límite negativo", () => {
    expect(stockLimitFor(product(-3))).toBe(0)
  })
})

describe("nextQuantity", () => {
  it("suma unidades", () => {
    expect(nextQuantity(2, 2, 5)).toBe(4)
  })

  it("no supera el stock", () => {
    expect(nextQuantity(4, 2, 5)).toBe(5)
  })

  it("no agrega si no hay stock", () => {
    expect(nextQuantity(0, 1, 0)).toBe(0)
  })

  it("ignora cantidades no positivas", () => {
    expect(nextQuantity(3, 0, 10)).toBe(3)
    expect(nextQuantity(3, -2, 10)).toBe(3)
  })
})
