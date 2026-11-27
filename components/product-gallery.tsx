"use client"

import { useState } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

interface ProductGalleryProps {
  images: string[]
  productName: string
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const galleryImages =
    images.length > 0
      ? images
      : [`/placeholder.svg?height=800&width=800&query=${encodeURIComponent(productName)}`]
  const activeImage = galleryImages[activeIndex] ?? galleryImages[0]

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
        <Image
          key={activeImage}
          src={activeImage}
          alt={`${productName} - Imagen ${activeIndex + 1}`}
          fill
          priority={activeIndex === 0}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {galleryImages.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Miniaturas del producto">
          {galleryImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Ver imagen ${index + 1} de ${productName}`}
              aria-pressed={index === activeIndex}
              className={cn(
                "relative h-16 w-16 overflow-hidden rounded-md border-2 transition-all sm:h-20 sm:w-20",
                index === activeIndex
                  ? "border-accent opacity-100"
                  : "border-transparent opacity-60 hover:opacity-100",
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
