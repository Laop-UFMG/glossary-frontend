"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { localStorageKeyToken } from "@/services/api"

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Acessa o localStorage apenas no lado do cliente
    const token = localStorage.getItem(localStorageKeyToken)
    
    if (!token) {
      // Se não tem token, expulsa para o login
      router.replace("/login")
    } else {
      // Se tem, libera o acesso
      setIsAuthenticated(true)
    }
  }, [router])

  // Enquanto verifica, mostra uma tela vazia ou um loading
  // Isso evita que a página protegida "pisque" na tela antes do redirecionamento
  if (!isAuthenticated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return <>{children}</>
}
