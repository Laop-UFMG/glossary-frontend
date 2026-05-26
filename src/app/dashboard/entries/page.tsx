"use client"

import { useEffect, useState, useCallback } from "react"
import api from "@/services/api"
import { Plus, Pencil, Trash2, Loader2, AlertCircle } from "lucide-react"
import { AsyncSearchSelect } from "@/components/async-search-select"

// Componentes UI
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog"

export default function EntradasPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Estado Principal do Modal de Entrada
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [editingEntryId, setEditingEntryId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    title: "", transcription: "", definition: "", observation: "",
    reference: "", year: new Date().getFullYear(), image: "", author_id: "" as number | ""
  })
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])

  // Estados dos Modais Rápidos (Criação inline)
  const [isAuthorModalOpen, setIsAuthorModalOpen] = useState(false)
  const [newAuthorName, setNewAuthorName] = useState("")
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState("")

  // Novos estados para exibir os nomes corretamente na edição
  const [authorSearchLabel, setAuthorSearchLabel] = useState("")
  const [preloadedCategories, setPreloadedCategories] = useState<any[]>([])

  // --- BUSCAR ENTRADAS ---
  const fetchEntries = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await api.get("/search/entries")
      setEntries(response.data.entries) 
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  // --- FUNÇÕES DE SALVAR ENTRADA ---
  const handleOpenCreate = () => {
    setEditingEntryId(null)
    setFormData({
      title: "", transcription: "", definition: "", observation: "",
      reference: "", year: new Date().getFullYear(), image: "", author_id: ""
    })
    setSelectedCategories([])
    setError(null)
    
    // Limpa os textos iniciais
    setAuthorSearchLabel("")
    setPreloadedCategories([])
    
    setIsDialogOpen(true)
  }

const handleOpenEdit = (entry: any) => {
    setEditingEntryId(entry.id)
    setFormData({
      title: entry.title, transcription: entry.transcription || "", definition: entry.definition || "",
      observation: entry.observation || "", reference: entry.reference || "", year: entry.year || 0,
      image: entry.image || "", author_id: entry.author?.id || entry.author_id || ""
    })
    
    setSelectedCategories(entry.categories ? entry.categories.map((c: any) => c.id) : [])
    setError(null)

    // A MÁGICA ACONTECE AQUI:
    // Salva o nome do autor e os objetos das categorias para passar ao componente
    setAuthorSearchLabel(entry.author?.name || "")
    setPreloadedCategories(entry.categories || [])

    setIsDialogOpen(true)
  }

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError(null)

    if (!formData.author_id) {
      setError("Por favor, selecione um autor.")
      setIsSaving(false); return;
    }

    try {
      if (editingEntryId) {
        // Atenção: A rota PUT /entries/{id} no seu openapi aceita o EntrySchema
        await api.put(`/entries/${editingEntryId}`, {
          entry: formData,
          categories_id: selectedCategories
        })
      } else {
        // A rota POST /entries/create-entry aceita entry e categories_id
        await api.post("/entries/create-entry", {
          entry: formData,
          categories_id: selectedCategories
        })
      }
      setIsDialogOpen(false)
      fetchEntries()
    } catch (err) {
      setError("Erro ao salvar entrada. Verifique os dados.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteEntry = async (id: number) => {
    if (!window.confirm("Deseja mesmo excluir?")) return
    await api.delete(`/entries/${id}`)
    fetchEntries()
  }

// --- FUNÇÕES DE CRIAÇÃO INLINE ---
  const handleQuickCreateAuthor = async () => {
    try {
      const res = await api.post("/authors/create-author", { name: newAuthorName })
      setFormData({ ...formData, author_id: res.data.id }) 
      setAuthorSearchLabel(res.data.name) // <--- AVISAMOS O NOME AQUI!
      setIsAuthorModalOpen(false)
      setNewAuthorName("")
    } catch (err) { alert("Erro ao criar autor") }
  }

  const handleQuickCreateCategory = async () => {
    try {
      const res = await api.post("/categories/create-category", { name: newCategoryName })
      setSelectedCategories([...selectedCategories, res.data.id]) 
      // <--- AVISAMOS O NOME AQUI PARA A BADGE APARECER NA HORA!
      setPreloadedCategories(prev => [...prev, { id: res.data.id, name: res.data.name }])
      setIsCategoryModalOpen(false)
      setNewCategoryName("")
    } catch (err) { alert("Erro ao criar categoria") }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gerenciar Entradas</h1>
          <p className="text-muted-foreground mt-1">Acervo principal do sistema.</p>
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="mr-2 h-4 w-4" /> Nova Entrada
        </Button>
      </div>

      <div className="rounded-md border bg-white dark:bg-slate-900">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Título</TableHead>
              <TableHead>Autor</TableHead>
              <TableHead>Ano</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
               <TableRow><TableCell colSpan={4} className="h-24 text-center"><Loader2 className="mx-auto animate-spin" /></TableCell></TableRow>
            ) : entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="font-medium">{entry.title}</TableCell>
                {/* Tenta mostrar o nome. Se vier só o ID do backend, mostra o ID para não quebrar */}
                <TableCell>{entry.author?.name || `Autor ID: ${entry.author_id}`}</TableCell>
                <TableCell>{entry.year}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(entry)}>
                    <Pencil className="h-4 w-4 text-blue-600" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteEntry(entry.id)}>
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* MODAL PRINCIPAL: CRIAR / EDITAR ENTRADA */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingEntryId ? "Editar Entrada" : "Criar Nova Entrada"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveEntry} className="space-y-4 py-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Título (Ocupa 2 colunas) */}
            <div className="space-y-2 md:col-span-2 mt-4">
              <Label>Título *</Label>
              <Input required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} />
            </div>

            {/* Autor (Usando nosso componente) */}
            <div className="space-y-2">
              <Label>Autor *</Label>
              <AsyncSearchSelect
                apiRoute="/search/authors"
                dataKey="authors"
                placeholder="Buscar Autor..."
                multiple={false}
                value={formData.author_id}
                onChange={(val) => setFormData({...formData, author_id: val})}
                onCreateNew={() => setIsAuthorModalOpen(true)}
                defaultSearch={authorSearchLabel} // <--- Passando o nome do autor aqui!
              />
            </div>

            {/* Categorias (Usando nosso componente) */}
            <div className="space-y-2">
              <Label>Categorias</Label>
              <AsyncSearchSelect
                apiRoute="/search/categories"
                dataKey="categories"
                placeholder="Buscar Categoria..."
                multiple={true}
                value={selectedCategories}
                onChange={setSelectedCategories}
                onCreateNew={() => setIsCategoryModalOpen(true)}
                preloadedOptions={preloadedCategories} // <--- Passando as categorias aqui!
              />
            </div>

            <div className="space-y-2">
              <Label>Ano</Label>
              <Input type="number" value={formData.year} onChange={(e) => setFormData({...formData, year: parseInt(e.target.value) || 0})} />
            </div>

            <div className="space-y-2">
              <Label>Referência</Label>
              <Input value={formData.reference} onChange={(e) => setFormData({...formData, reference: e.target.value})} />
            </div>

            {/* Campos Longos */}
            <div className="space-y-2 md:col-span-2">
              <Label>Definição</Label>
              <Textarea rows={3} value={formData.definition} onChange={(e) => setFormData({...formData, definition: e.target.value})} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Transcrição</Label>
              <Textarea rows={3} value={formData.transcription} onChange={(e) => setFormData({...formData, transcription: e.target.value})} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Observação</Label>
              <Textarea rows={3} value={formData.observation} onChange={(e) => setFormData({...formData, observation: e.target.value})} />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Imagem (URL)</Label>
              <Input value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} placeholder="https://exemplo.com/imagem.png" />
            </div>

            {error && (
              <div className="md:col-span-2 flex items-center gap-2 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                <AlertCircle className="h-4 w-4" /> <span>{error}</span>
              </div>
            )}

            <DialogFooter className="md:col-span-2">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={isSaving}>{isSaving ? <Loader2 className="animate-spin mr-2" /> : null} Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* MINI MODAL: CRIAR AUTOR RAPIDAMENTE */}
      <Dialog open={isAuthorModalOpen} onOpenChange={setIsAuthorModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader><DialogTitle>Criar Novo Autor</DialogTitle></DialogHeader>
          <div className="py-4 space-y-2">
            <Label>Nome do Autor</Label>
            <Input value={newAuthorName} onChange={(e) => setNewAuthorName(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAuthorModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleQuickCreateAuthor}>Salvar Autor</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* MINI MODAL: CRIAR CATEGORIA RAPIDAMENTE */}
      <Dialog open={isCategoryModalOpen} onOpenChange={setIsCategoryModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader><DialogTitle>Criar Nova Categoria</DialogTitle></DialogHeader>
          <div className="py-4 space-y-2">
            <Label>Nome da Categoria</Label>
            <Input value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCategoryModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleQuickCreateCategory}>Salvar Categoria</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
