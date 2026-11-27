"use client"

import { useState } from "react"
import { ShoppingCart, Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { useCart } from "@/hooks/use-cart"
import { useAuth } from "@/hooks/use-auth"
import { CartSheet } from "@/components/cart-sheet"
import { UserMenu } from "@/components/user-menu"
import Link from "next/link"

const NAV_LINKS = [
  { href: "/#productos", label: "Productos" },
  { href: "/#categorias", label: "Categorías" },
  { href: "/#contacto", label: "Contacto" },
]

export function Header() {
  const { items } = useCart()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary sm:h-8 sm:w-8">
              <span className="text-base font-bold text-primary-foreground sm:text-lg">3D</span>
            </div>
            <span className="text-lg font-bold sm:text-xl">Veilen</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium transition-colors hover:text-accent"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <CartSheet>
              <Button
                variant="outline"
                size="icon"
                aria-label={`Abrir carrito${itemCount > 0 ? ` (${itemCount} ${itemCount === 1 ? "producto" : "productos"})` : ""}`}
                className="relative h-8 w-8 bg-transparent sm:h-9 sm:w-9"
              >
                <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5" />
                {itemCount > 0 && (
                  <Badge className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center bg-accent p-0 text-xs text-accent-foreground sm:-right-2 sm:-top-2 sm:h-5 sm:w-5">
                    {itemCount}
                  </Badge>
                )}
              </Button>
            </CartSheet>

            <div className="hidden md:flex">
              <UserMenu />
            </div>

            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Abrir menú"
                  className="h-8 w-8 sm:h-9 sm:w-9"
                >
                  <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </SheetTrigger>

              <SheetContent className="flex flex-col">
                <nav className="mt-8 flex flex-col gap-1" aria-label="Navegación principal">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={closeMenu}
                      className="rounded-md px-2 py-3 text-lg font-medium transition-colors hover:bg-muted hover:text-accent"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>

                <div className="mt-6 border-t border-border pt-6">
                  {user ? (
                    <div className="flex flex-col gap-1">
                      <p className="truncate px-2 pb-2 text-sm text-muted-foreground">{user.email}</p>
                      <Link
                        href="/perfil"
                        onClick={closeMenu}
                        className="rounded-md px-2 py-2.5 text-base font-medium transition-colors hover:bg-muted"
                      >
                        Mi perfil
                      </Link>
                      <Link
                        href="/configuracion"
                        onClick={closeMenu}
                        className="rounded-md px-2 py-2.5 text-base font-medium transition-colors hover:bg-muted"
                      >
                        Configuración
                      </Link>
                      {user.isAdmin && (
                        <Link
                          href="/admin"
                          onClick={closeMenu}
                          className="rounded-md px-2 py-2.5 text-base font-medium transition-colors hover:bg-muted"
                        >
                          Panel admin
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          logout()
                          closeMenu()
                        }}
                        className="rounded-md px-2 py-2.5 text-left text-base font-medium text-destructive transition-colors hover:bg-muted"
                      >
                        Cerrar sesión
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Button asChild variant="outline" className="w-full">
                        <Link href="/login" onClick={closeMenu}>
                          Iniciar sesión
                        </Link>
                      </Button>
                      <Button asChild className="w-full">
                        <Link href="/register" onClick={closeMenu}>
                          Registrarse
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}
