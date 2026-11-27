/** Valida que una imagen sea una ruta local o una URL http(s). */
export function isValidImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false
  const url = value.trim()
  return url.startsWith("/") || /^https?:\/\//i.test(url)
}

/**
 * Parsea URLs de imágenes separadas por saltos de línea o comas.
 *
 * No rompe URLs que contienen comas en el query string (por ejemplo,
 * `?x-oss-process=image/resize,w_400/format,webp`): solo separa cuando la
 * coma va seguida por el inicio de otra URL.
 */
export function parseImageUrls(raw: string): string[] {
  return raw
    .split(/[\n,]\s*(?=https?:\/\/|\/)/)
    .map((value) => value.trim())
    .filter((value) => isValidImageUrl(value))
}
