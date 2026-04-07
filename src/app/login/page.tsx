"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import api, { localStorageKeyToken } from "@/services/api" // Importa a API e a chave do token

// Importações dos componentes do Shadcn/UI
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { AlertCircle, Loader2 } from "lucide-react" // Ícones (o shadcn usa lucide por padrão)

export default function LoginPage() {
  const router = useRouter()
  
  // Estados do formulário
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  
  // Estados de feedback visual
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Hook para verificar se o usuário já está logado
  useEffect(() => {
    const token = localStorage.getItem(localStorageKeyToken);

    // Se um token for encontrado, redireciona para o dashboard
    if (token) {
      router.push("/dashboard");
    }
  }, [router]); // A dependência `router` garante que o hook tem acesso ao router atualizado.

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault() // Evita o recarregamento da página
    setIsLoading(true)
    setError(null)

    try {
      // 1. Faz a chamada ao Backend (FastAPI)
      // Para o endpoint de token do FastAPI (OAuth2PasswordRequestForm),
      // os dados devem ser enviados como 'form data'.
      const formData = new FormData();
      formData.append("username", email);
      formData.append("password", password);

      const response = await api.post("/auth/token", formData);

      // 2. Extrai o token da resposta
      // O FastAPI com OAuth2PasswordBearer retorna: { access_token: "...", token_type: "bearer" }
      const { access_token } = response.data

      if (!access_token) {
        throw new Error("Token não recebido do servidor.")
      }

      // 3. Salva no LocalStorage (como combinamos)
      // O nome da chave deve ser o mesmo que você usa no seu interceptor do Axios.
      localStorage.setItem(localStorageKeyToken, access_token)

      // 4. Redireciona para o Dashboard
      router.push("/dashboard")

    } catch (err: any) {
      console.error(err)
      // Tratamento básico de erro
      if (err.response?.status === 401) {
        setError("E-mail ou senha incorretos.")
      } else {
        setError("Ocorreu um erro ao tentar entrar.")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    // Container centralizado na tela inteira
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">Acesso ao Sistema do Glossario</CardTitle>
          <CardDescription className="text-center">
            Digite suas credenciais para entrar
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            
            {/* Campo de E-mail */}
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="user@mail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Campo de Senha */}
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input 
                id="password" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Exibição de Erros */}
            {error && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/15 p-3 text-sm text-destructive dark:bg-destructive/25">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            {/* Botão de Submit */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </Button>

          </form>
        </CardContent>
        
        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
             Problemas no acesso? entre em contato com a administração
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
