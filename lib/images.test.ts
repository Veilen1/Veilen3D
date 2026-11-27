import { describe, expect, it } from "vitest"
import { isValidImageUrl, parseImageUrls } from "./images"

describe("isValidImageUrl", () => {
  it("acepta rutas locales y http(s)", () => {
    expect(isValidImageUrl("/uploads/foto.png")).toBe(true)
    expect(isValidImageUrl("https://example.com/foto.png")).toBe(true)
    expect(isValidImageUrl("http://example.com/foto.png")).toBe(true)
  })

  it("rechaza valores inválidos", () => {
    expect(isValidImageUrl("webp")).toBe(false)
    expect(isValidImageUrl("w_400/format")).toBe(false)
    expect(isValidImageUrl("")).toBe(false)
    expect(isValidImageUrl(null)).toBe(false)
  })
})

describe("parseImageUrls", () => {
  it("separa por comas entre URLs", () => {
    expect(parseImageUrls("https://a.com/1.png, https://a.com/2.png")).toEqual([
      "https://a.com/1.png",
      "https://a.com/2.png",
    ])
  })

  it("no rompe URLs con comas en el query string", () => {
    const url = "https://makerworld.bblmw.com/model.png?x-oss-process=image/resize,w_400/format,webp"
    expect(parseImageUrls(url)).toEqual([url])
  })

  it("separa por saltos de línea", () => {
    expect(parseImageUrls("https://a.com/1.png\nhttps://a.com/2.png")).toEqual([
      "https://a.com/1.png",
      "https://a.com/2.png",
    ])
  })

  it("descarta fragmentos inválidos", () => {
    expect(parseImageUrls("w_400/format, webp")).toEqual([])
  })
})
