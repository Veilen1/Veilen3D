"use client"

import type React from "react"
import { useState, useRef, useEffect, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useIsMobile } from "@/hooks/use-mobile"

// ============================================================================
// Types
// ============================================================================

interface ProductCarouselProps {
  images: string[]
  productName: string
  href?: string
}

// ============================================================================
// Component
// ============================================================================

export function ProductCarousel({ images, productName, href }: ProductCarouselProps) {
  // Estado del carrusel
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovering, setIsHovering] = useState(false)
  
  // Estado del drag (solo mÃ³vil)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [dragOffset, setDragOffset] = useState(0)
  
  // Refs
  const containerRef = useRef<HTMLDivElement>(null)
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const autoRotateRef = useRef<NodeJS.Timeout | null>(null)
  
  // Hooks
  const isMobile = useIsMobile()

  // --------------------------------------------------------------------------
  // Cleanup de timeouts
  // --------------------------------------------------------------------------
  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
      if (autoRotateRef.current) clearInterval(autoRotateRef.current)
    }
  }, [])

  // --------------------------------------------------------------------------
  // Auto-rotaciÃ³n en hover (despuÃ©s de 1 segundo, cambia cada 2 segundos)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!isHovering || images.length <= 1) return

    // Iniciar auto-rotaciÃ³n despuÃ©s de 1 segundo de hover
    hoverTimeoutRef.current = setTimeout(() => {
      autoRotateRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
      }, 2000)
    }, 1000)

    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current)
      if (autoRotateRef.current) clearInterval(autoRotateRef.current)
    }
  }, [isHovering, images.length])

  // --------------------------------------------------------------------------
  // NavegaciÃ³n
  // --------------------------------------------------------------------------
  const goToPrevious = useCallback(
    (e?: React.MouseEvent | React.TouchEvent) => {
      e?.stopPropagation()
      setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
    },
    [images.length]
  )

  const goToNext = useCallback(
    (e?: React.MouseEvent | React.TouchEvent) => {
      e?.stopPropagation()
      setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
    },
    [images.length]
  )

  const goToIndex = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex(index)
  }

  // --------------------------------------------------------------------------
  // Touch/Drag handlers (solo mÃ³vil)
  // --------------------------------------------------------------------------
  const handleDragStart = (clientX: number) => {
    if (!isMobile) return
    setIsDragging(true)
    setStartX(clientX)
    setDragOffset(0)
  }

  const handleDragMove = (clientX: number) => {
    if (!isDragging || !isMobile) return
    setDragOffset(clientX - startX)
  }

  const handleDragEnd = () => {
    if (!isDragging) return
    setIsDragging(false)

    const threshold = 50 // MÃ­nimo de pÃ­xeles para cambiar de imagen
    if (dragOffset > threshold) {
      goToPrevious()
    } else if (dragOffset < -threshold) {
      goToNext()
    }
    setDragOffset(0)
  }

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return
    handleDragStart(e.touches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isMobile) return
    handleDragMove(e.touches[0].clientX)
  }

  const handleMouseLeave = () => {
    setIsHovering(false)
    handleDragEnd()
  }

  // --------------------------------------------------------------------------
  // Render: Sin imÃ¡genes
  // --------------------------------------------------------------------------
  if (!images || images.length === 0) {
    return (
      <div className="relative aspect-square overflow-hidden bg-muted">
        <Image
          src={`/placeholder.svg?height=400&width=400&query=${encodeURIComponent(productName)}`}
          alt={productName}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className="object-cover"
        />
      </div>
    )
  }

  // --------------------------------------------------------------------------
  // Render: Con imÃ¡genes
  // --------------------------------------------------------------------------
  const containerClasses = [
    "relative aspect-square overflow-hidden bg-muted group",
    isMobile ? "touch-pan-y select-none" : "",
  ].join(" ")

  const containerStyle = {
    cursor: isMobile ? (isDragging ? "grabbing" : "grab") : "default",
  }

  const imageContent = (
    <div
      className="relative h-full w-full transition-transform duration-200"
      style={{
        transform: isDragging ? `translateX(${dragOffset}px)` : "translateX(0)",
      }}
    >
      <Image
        src={images[currentIndex] || `/placeholder.svg?height=400&width=400&query=${encodeURIComponent(productName)}`}
        alt={`${productName} - Imagen ${currentIndex + 1}`}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
        className={`object-cover transition-transform duration-300 ${
          isHovering && !isDragging ? "scale-105" : ""
        }`}
        draggable={false}
      />
    </div>
  )

  return (
    <div
      ref={containerRef}
      className={containerClasses}
      style={containerStyle}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleDragEnd}
    >
      {/* Imagen actual con efecto de drag */}
      {href ? (
        <Link href={href} className="block h-full w-full" aria-label={`Ver ${productName}`}>
          {imageContent}
        </Link>
      ) : (
        imageContent
      )}

      {/* Controles de navegaciÃ³n (solo si hay mÃºltiples imÃ¡genes) */}
      {images.length > 1 && (
        <>
          {/* Flechas de navegaciÃ³n (solo desktop) */}
          <Button
            variant="secondary"
            size="icon"
            aria-label="Imagen anterior"
            className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 hidden sm:flex"
            onClick={goToPrevious}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="secondary"
            size="icon"
            aria-label="Imagen siguiente"
            className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 hidden sm:flex"
            onClick={goToNext}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          {/* Indicadores de pÃ¡gina */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={(e) => goToIndex(index, e)}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? "w-6 bg-primary"
                    : "w-2 bg-white/60 hover:bg-white/80"
                }`}
                aria-label={`Ir a imagen ${index + 1}`}
              />
            ))}
          </div>

          {/* Indicador de swipe (solo mÃ³vil) */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 sm:hidden">
            <span className="text-xs text-white/70 bg-black/30 px-2 py-1 rounded-full">
              Desliza â† â†’
            </span>
          </div>
        </>
      )}
    </div>
  )
}
