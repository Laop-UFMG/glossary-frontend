"use client"

import { useEffect, useState, useCallback } from "react"
import api from "@/services/api"
import { Plus, Pencil, Trash2, Loader2, AlertCircle, ShieldAlert } from "lucide-react"

// Componentes do Shadcn/UI
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { localStorageKeyToken } from "@/services/api"

interface UserPublic {
  id: number
  email: string
  role: string
}

export default function UsuariosPage() {
  const [users, setUsers] = useState<UserPublic[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)

  // Estados do Modal
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [editingUserId, setEditingUserId] = useState<number | null>(null)
  const [formData, setFormData] = useState({ email: "", password: "" })

  const fetchUsers = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await api.get("/users/")
      setUsers(response.data.users) 
    } catch (err: any) {
      console.error("Erro ao buscar usuários", err)
      if (err.response?.status === 403 || err.response?.status === 401) {
        setIsAdmin(false)
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const token = localStorage.getItem(localStorageKeyToken)
    if (token) {
      try {
        // Corrige caracteres do Base64Url para Base64 padrão antes do atob
        const base64Url = token.split('.')[1]
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
        const decodedPayload = JSON.parse(atob(base64))
        
        if (decodedPayload.role === 'admin') {
          setIsAdmin(true)
          fetchUsers()
        } else {
          setIsAdmin(false)
          setIsLoading(false)
        }
      } catch (e) {
        console.error("Erro ao decodificar token", e)
        setIsAdmin(false)
        setIsLoading(false)
      }
    } else {
      setIsAdmin(false)
      setIsLoading(false)
    }
  }, [fetchUsers])

  const handleOpenCreate = () => {
    setEditingUserId(null)
    setFormData({ email: "", password: "" })
    setError(null)
    setIsDialogOpen(true)
  }

  const handleOpenEdit = (user: UserPublic) => {
    setEditingUserId(user.id)
    setFormData({ email: user.email, password: "" })
    setError(null)
    setIsDialogOpen(true)
  }

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)
    try {
      if (editingUserId) {
        await api.put(`/users/${editingUserId}`, formData)
      } else {
        await api.post("/users/", formData)
      }
      setIsDialogOpen(false)
      fetchUsers()
    } catch (err: any) {
      console.error(err)
      setError("Erro ao salvar usuário. Verifique os dados.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm("Tem certeza que deseja excluir este usuário?")) return
    try {
      await api.delete(`/users/${id}`)
      fetchUsers()
    } catch (err) {
      console.error("Erro ao excluir", err)
      alert("Não foi possível excluir o usuário.")
    }
  }

  if (isAdmin === false) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-4 animate-in fade-in zoom-in duration-300">
        <div className="rounded-full bg-destructive/10 p-6">
          <ShieldAlert className="h-12 w-12 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Acesso Restrito</h1>
        <p className="text-muted-foreground max-w-sm">
          Você não possui privilégios de administrador para visualizar ou gerenciar os usuários do sistema.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciar Usuários</h1>
          <p className="text-muted-foreground mt-1">
            Crie, edite ou remova acessos administrativos.
          </p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="mr-2 h-4 w-4" /> Novo Usuário
        </Button>
      </div>

      <div className="rounded-md border bg-white dark:bg-slate-900">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>E-mail</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center text-muted-foreground">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.email}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(user)}>
                      <Pencil className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteUser(user.id)}>
                      <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* AQUI ESTÁ O MODAL COMPLETO QUE HAVIA SIDO CORTADO */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingUserId ? "Editar Usuário" : "Criar Usuário"}</DialogTitle>
            <DialogDescription>
              {editingUserId 
                ? "Atualize as informações do usuário abaixo." 
                : "Preencha os dados para cadastrar um novo acesso."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveUser} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">
                {editingUserId ? "Nova Senha" : "Senha"}
              </Label>
              <Input
                id="password"
                type="password"
                required={!editingUserId} 
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              {editingUserId && (
                <p className="text-xs text-muted-foreground">
                  Digite uma nova senha para alterar. (Ou deixe em branco se o backend permitir manter a atual)
                </p>
              )}
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
                disabled={isSaving}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Salvar
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
