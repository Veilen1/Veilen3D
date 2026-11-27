import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"

export default function ProductNotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="max-w-md text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Error 404</p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            No encontramos este producto
          </h1>
          <p className="mt-3 text-pretty text-muted-foreground">
            Puede que ya no esté disponible o que el enlace esté mal. Mirá el catálogo completo o
            escribinos y te ayudamos.
          </p>
          <Button asChild className="mt-6">
            <Link href="/#productos">Ver productos</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  )
}
