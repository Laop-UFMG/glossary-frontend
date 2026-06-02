"use client"

import { usePathname } from "next/navigation"

export function GlobalHeader() {
  const pathname = usePathname()

  // Se estivermos dentro de /dashboard, não exibe este cabeçalho global
  if (pathname?.startsWith("/dashboard")) {
    return null
  }

  return (
    <header className="h-14 border-b flex items-center justify-between px-6 sticky top-0 bg-white z-50">
      <div className="font-bold text-xl tracking-tight">Glossário</div>
      <div className="text-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer transition-colors">Menu</div>
    </header>
  )
}
