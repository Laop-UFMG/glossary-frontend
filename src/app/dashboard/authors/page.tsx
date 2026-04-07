"use client"

import { useEffect, useState, useCallback } from "react"
import api from "@/services/api"
import { Plus, Pencil, Trash2, Loader2, AlertCircle } from "lucide-react"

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

// Tipagem baseada no AuthorSchemaPublic do seu openapi.json
interface AuthorPublic {
  id: number
  name: string
}

export default function AutoresPage() {
  const [authors, setAuthors] = useState<AuthorPublic[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Estados do Modal
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [editingAuthorId, setEditingAuthorId] = useState<number | null>(null)
  const [formData, setFormData] = useState({ name: "" })

  // Buscar Autores
  const fetchAuthors = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await api.get("/search/authors")
      setAuthors(response.data.authors) 
    } catch (err) {
      console.error("Erro ao buscar autores", err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Como a página é liberada para todos os logados, 
  // basta chamar a busca assim que a tela carregar.
  useEffect(() => {
    fetchAuthors()
  }, [fetchAuthors])

  const handleOpenCreate = () => {
    setEditingAuthorId(null)
    setFormData({ name: "" })
    setError(null)
    setIsDialogOpen(true)
  }

  const handleOpenEdit = (author: AuthorPublic) => {
    setEditingAuthorId(author.id)
    setFormData({ name: author.name })
    setError(null)
    setIsDialogOpen(true)
  }

  const handleSaveAuthor = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)

    try {
      if (editingAuthorId) {
        // Rota de PUT: /authors/{id}
        await api.put(`/authors/${editingAuthorId}`, formData)
      } else {
        // Rota de POST: /authors/create-author
        await api.post("/authors/create-author", formData)
      }
      setIsDialogOpen(false)
      fetchAuthors()
    } catch (err: any) {
      console.error(err)
      setError("Erro ao salvar autor. Verifique os dados.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteAuthor = async (id: number) => {
    if (!window.confirm("Tem certeza que deseja excluir este autor?")) return
    try {
      await api.delete(`/authors/${id}`)
      fetchAuthors()
    } catch (err) {
      console.error("Erro ao excluir", err)
      alert("Não foi possível excluir o autor.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciar Autores</h1>
          <p className="text-muted-foreground mt-1">
            Cadastre e edite os autores do sistema.
          </p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="mr-2 h-4 w-4" /> Novo Autor
        </Button>
      </div>

      <div className="rounded-md border bg-white dark:bg-slate-900">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome do Autor</TableHead>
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
            ) : authors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center text-muted-foreground">
                  Nenhum autor cadastrado.
                </TableCell>
              </TableRow>
            ) : (
              authors.map((author) => (
                <TableRow key={author.id}>
                  <TableCell className="font-medium">{author.name}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(author)}>
                      <Pencil className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteAuthor(author.id)}>
                      <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingAuthorId ? "Editar Autor" : "Criar Autor"}</DialogTitle>
            <DialogDescription>
              {editingAuthorId 
                ? "Altere o nome do autor selecionado." 
                : "Insira o nome do novo autor."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveAuthor} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome</Label>
              <Input
                id="name"
                type="text"
                placeholder="Ex: Machado de Assis"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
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
