"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import ProtectedRoute from "@/components/protected-route"
import { Users, LayoutDashboard, LogOut, UserPen, Tags, Library} from "lucide-react"
import { cn } from "@/lib/utils" // Utilitário do shadcn para classes
import { localStorageKeyToken } from "@/services/api"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()

  function handleLogout() {
    localStorage.removeItem(localStorageKeyToken)
    router.push("/login")
  }

  
  const sidebarLinks = [
    {
      name: "Início",
      href: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Autores",
      href: "/dashboard/authors",
      icon: UserPen, 
    },
    {
      name: "Categorias",
      href: "/dashboard/categories",
      icon: Tags, 
    },
    {
      name: "Entradas",
      href: "/dashboard/entries",
      icon: Library,
    },
    {
      name: "Gerenciar Usuários",
      href: "/dashboard/users",
      icon: Users,
    },

  ]

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
        
        {/* SIDEBAR FIXO */}
        <aside className="w-64 fixed inset-y-0 left-0 z-40 flex flex-col border-r bg-white dark:bg-slate-900">
          <div className="flex h-16 items-center border-b px-6">
            <span className="text-lg font-bold">Meu Painel</span>
          </div>
          
          <nav className="flex-1 space-y-1 p-4">
            {sidebarLinks.map((link) => {
              const isActive = pathname === link.href
              const Icon = link.icon
              
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary text-primary-foreground" // Cor ativa (usa a cor principal do tema)
                      : "text-muted-foreground hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-50"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.name}
                </Link>
              )
            })}
          </nav>

          {/* Botão de Logout no rodapé do sidebar */}
          <div className="border-t p-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </aside>

        {/* CONTEÚDO PRINCIPAL */}
        {/* A margem esquerda (pl-64) compensa a largura do sidebar fixo (w-64) */}
        <main className="flex-1 pl-64">
          <div className="p-8">
            {children}
          </div>
        </main>

      </div>
    </ProtectedRoute>
  )
}
