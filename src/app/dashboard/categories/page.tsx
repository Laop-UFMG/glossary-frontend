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

// Tipagem baseada no CategorySchemaPublic do seu openapi.json
interface CategoryPublic {
  id: number
  name: string
}

export default function CategoriasPage() {
  const [categories, setCategories] = useState<CategoryPublic[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Estados do Modal
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null)
  const [formData, setFormData] = useState({ name: "" })

  // Buscar Categorias (Rota /search/categories)
  const fetchCategories = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await api.get("/search/categories")
      setCategories(response.data.categories) 
    } catch (err) {
      console.error("Erro ao buscar categorias", err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleOpenCreate = () => {
    setEditingCategoryId(null)
    setFormData({ name: "" })
    setError(null)
    setIsDialogOpen(true)
  }

  const handleOpenEdit = (category: CategoryPublic) => {
    setEditingCategoryId(category.id)
    setFormData({ name: category.name })
    setError(null)
    setIsDialogOpen(true)
  }

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)

    try {
      if (editingCategoryId) {
        // Rota de PUT: /categories/{id}
        await api.put(`/categories/${editingCategoryId}`, formData)
      } else {
        // Rota de POST: /categories/create-category
        await api.post("/categories/create-category", formData)
      }
      setIsDialogOpen(false)
      fetchCategories()
    } catch (err: any) {
      console.error(err)
      setError("Erro ao salvar categoria. Verifique os dados.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteCategory = async (id: number) => {
    if (!window.confirm("Tem certeza que deseja excluir esta categoria?")) return
    try {
      await api.delete(`/categories/${id}`)
      fetchCategories()
    } catch (err) {
      console.error("Erro ao excluir", err)
      alert("Não foi possível excluir a categoria.")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciar Categorias</h1>
          <p className="text-muted-foreground mt-1">
            Crie e edite as categorias para classificar os seus registros.
          </p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="mr-2 h-4 w-4" /> Nova Categoria
        </Button>
      </div>

      <div className="rounded-md border bg-white dark:bg-slate-900">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome da Categoria</TableHead>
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
            ) : categories.length === 0 ? (
              <TableRow>
                <TableCell colSpan={2} className="h-24 text-center text-muted-foreground">
                  Nenhuma categoria cadastrada.
                </TableCell>
              </TableRow>
            ) : (
              categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(category)}>
                      <Pencil className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteCategory(category.id)}>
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
            <DialogTitle>{editingCategoryId ? "Editar Categoria" : "Criar Categoria"}</DialogTitle>
            <DialogDescription>
              {editingCategoryId 
                ? "Altere o nome da categoria selecionada." 
                : "Insira o nome da nova categoria."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveCategory} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Categoria</Label>
              <Input
                id="name"
                type="text"
                placeholder="Ex: Ficção Científica, Tutorial, etc."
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
