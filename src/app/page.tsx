"use client"

import { useState, useEffect, useRef } from "react"
import api from "@/services/api"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Search, ChevronDown, ArrowLeft } from "lucide-react"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu"

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

const getImageUrl = (image: any) => {
  if (!image) return ""
  if (typeof image === "string") return image
  if (image.url) {
    if (image.url.startsWith("/")) {
      const base = api.defaults.baseURL ? api.defaults.baseURL.replace(/\/api\/?$/, "") : "http://localhost:3000"
      return `${base}${image.url}`
    }
    return image.url
  }
  return ""
}

export default function Home() {
  const [entries, setEntries] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [selectedEntry, setSelectedEntry] = useState<any>(null)

  // Filter States
  const [authors, setAuthors] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [selectedAuthor, setSelectedAuthor] = useState<string>("all")
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])

  // States and refs for intersection observer (floating back button)
  const [showFloatingBack, setShowFloatingBack] = useState(false)
  const [renderedEntry, setRenderedEntry] = useState<any>(null)
  const topObserverRef = useRef<HTMLDivElement>(null)

  // Sync renderedEntry with selectedEntry when truthy to preserve content during transition
  useEffect(() => {
    if (selectedEntry) {
      setRenderedEntry(selectedEntry)
    }
  }, [selectedEntry])

  // Fetch authors and categories on component mount
  useEffect(() => {
    const fetchFilterData = async () => {
      try {
        const [authorsRes, categoriesRes] = await Promise.all([
          api.get("/users", { params: { 'where[roles][contains]': 'autor', limit: 100 } }),
          api.get("/glossary-categories", { params: { limit: 100 } })
        ])
        setAuthors(authorsRes.data.docs || [])
        setCategories(categoriesRes.data.docs || [])
      } catch (error) {
        console.error("Erro ao carregar dados dos filtros:", error)
      }
    }
    fetchFilterData()
  }, [])

  useEffect(() => {
    const fetchEntries = async () => {
      setIsLoading(true)
      try {
        const params: any = {
          depth: 1,
          limit: 100
        }
        
        if (search) {
          params['where[titleNormalized][contains]'] = normalizeText(search)
        }

        if (selectedAuthor && selectedAuthor !== "all") {
          params['where[author][equals]'] = parseInt(selectedAuthor)
        }
        
        if (selectedCategories.length > 0) {
          selectedCategories.forEach((id, index) => {
            params[`where[categories][in][${index}]`] = id
          })
        }

        const res = await api.get(`/glossary-entries`, { params })
        setEntries(res.data.docs || [])
      } catch (error) {
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }
    
    // Simple debounce
    const timeout = setTimeout(() => {
      fetchEntries()
    }, 300)

    return () => clearTimeout(timeout)
  }, [search, selectedAuthor, selectedCategories])

  useEffect(() => {
    if (!selectedEntry) {
      setShowFloatingBack(false)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowFloatingBack(!entry.isIntersecting)
      },
      { threshold: 0 }
    )

    const currentRef = topObserverRef.current
    if (currentRef) {
      observer.observe(currentRef)
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef)
      }
    }
  }, [selectedEntry])

  return (
    <div className="flex w-full h-[calc(100vh-3.5rem)] overflow-hidden">
        {/* Sidebar */}
        <div className={`w-full md:w-80 border-r flex flex-col shrink-0 bg-white z-0 ${selectedEntry ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 flex flex-col gap-4 h-full">
            {/* Search */}
            <div className="space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Search entries..." 
                  className="pl-8" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Filters */}
            <div className="space-y-4 border-b pb-4">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase">Autor</Label>
                <Select value={selectedAuthor} onValueChange={setSelectedAuthor}>
                  <SelectTrigger className="h-8">
                    <SelectValue placeholder="Selecione um autor..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os autores</SelectItem>
                    {authors.map((author) => (
                      <SelectItem key={author.id} value={author.id.toString()}>
                        {author.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground uppercase">Categorias</Label>
                <DropdownMenu>
                  <DropdownMenuTrigger className="flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs ring-offset-background placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1 text-left cursor-default">
                    <span className="text-sm truncate">
                      {selectedCategories.length === 0
                        ? "Selecione categorias..."
                        : selectedCategories.length === 1
                        ? categories.find((c) => c.id === selectedCategories[0])?.name || "1 categoria"
                        : `${selectedCategories.length} categorias`}
                    </span>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 max-h-60 overflow-y-auto">
                    {categories.map((category) => (
                      <DropdownMenuCheckboxItem
                        key={category.id}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedCategories([...selectedCategories, category.id])
                          } else {
                            setSelectedCategories(selectedCategories.filter((id) => id !== category.id))
                          }
                        }}
                        onSelect={(e) => e.preventDefault()}
                      >
                        {category.name}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* List of Entries */}
            <ScrollArea className="flex-1 -mx-2 px-2">
              {isLoading ? (
                <div className="flex justify-center p-4">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="space-y-1">
                  {entries.map((entry, index) => (
                    <button
                      key={entry.id}
                      onClick={() => setSelectedEntry(entry)}
                      className={`w-full text-left px-3 py-2 rounded-sm text-sm transition-colors flex items-center gap-3 group ${
                        selectedEntry?.id === entry.id 
                          ? 'bg-muted font-medium' 
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      <span className="text-muted-foreground text-xs w-4 text-right">{index + 1}.</span>
                      <span className="line-clamp-1 flex-1">{entry.title}</span>
                    </button>
                  ))}
                  {entries.length === 0 && (
                    <div className="text-center text-sm text-muted-foreground p-4">
                      Nenhuma entrada.
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>

        {/* Main Content Area */}
        <div className={`
          overflow-y-auto bg-white p-6 md:p-12
          fixed inset-x-0 bottom-0 top-14 z-40
          transition-transform duration-300 ease-in-out
          md:static md:flex-1 md:z-0 md:translate-x-0 md:inset-auto md:h-auto
          ${selectedEntry ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}
        `}>
          {renderedEntry ? (
            <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
              <div ref={topObserverRef} />
              <button 
                onClick={() => setSelectedEntry(null)} 
                className="md:hidden flex items-center gap-2 text-sm font-semibold text-primary/95 bg-secondary hover:bg-secondary/80 px-3 py-2 rounded-md transition-colors w-fit mb-4"
              >
                ← Voltar para a lista
              </button>



              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-4">{renderedEntry.title}</h1>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground border-b pb-6">
                  {renderedEntry.author && (
                    <span className="flex items-center gap-1">
                      <span className="font-semibold uppercase text-xs">Autor:</span> {renderedEntry.author.name}
                    </span>
                  )}
                  {renderedEntry.year && (
                    <span className="flex items-center gap-1">
                      <span className="font-semibold uppercase text-xs">Ano:</span> {renderedEntry.year}
                    </span>
                  )}
                </div>
              </div>

              {renderedEntry.categories && renderedEntry.categories.length > 0 && (
                <div className="flex flex-col md:flex-row items-start gap-2 md:gap-4">
                  <span className="font-semibold text-sm uppercase text-muted-foreground mt-1 w-24 shrink-0">Categorias</span>
                  <div className="flex flex-wrap gap-2">
                    {renderedEntry.categories.map((cat: any) => (
                      <span key={cat.id} className="bg-secondary text-secondary-foreground px-2.5 py-0.5 rounded text-xs font-medium">
                        {cat.name}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {renderedEntry.reference && (
                <div className="flex flex-col md:flex-row items-start gap-2 md:gap-4">
                  <span className="font-semibold text-sm uppercase text-muted-foreground w-24 shrink-0">Referência</span>
                  <p className="text-sm flex-1 leading-relaxed">{renderedEntry.reference}</p>
                </div>
              )}

              {renderedEntry.definition && (
                <div className="flex flex-col md:flex-row items-start gap-2 md:gap-4">
                  <span className="font-semibold text-sm uppercase text-muted-foreground w-24 shrink-0 mt-1">Definição</span>
                  <p className="whitespace-pre-wrap text-foreground/90 flex-1 leading-relaxed text-base md:text-lg">
                    {renderedEntry.definition}
                  </p>
                </div>
              )}

              {renderedEntry.transcription && (
                <div className="flex flex-col md:flex-row items-start gap-2 md:gap-4">
                  <span className="font-semibold text-sm uppercase text-muted-foreground w-24 shrink-0 mt-1">Transcrição</span>
                  <p className="whitespace-pre-wrap text-foreground/80 flex-1 leading-relaxed italic border-l-2 pl-4 border-muted">
                    {renderedEntry.transcription}
                  </p>
                </div>
              )}

              {renderedEntry.observation && (
                <div className="flex flex-col md:flex-row items-start gap-2 md:gap-4">
                  <span className="font-semibold text-sm uppercase text-muted-foreground w-24 shrink-0 mt-1">Observação</span>
                  <p className="whitespace-pre-wrap text-foreground/80 flex-1 leading-relaxed text-sm bg-muted/30 p-4 rounded-md">
                    {renderedEntry.observation}
                  </p>
                </div>
              )}

              {renderedEntry.image && (
                <div className="flex flex-col md:flex-row items-start gap-2 md:gap-4 pt-4">
                  <span className="font-semibold text-sm uppercase text-muted-foreground w-24 shrink-0">Imagem</span>
                  <div className="flex-1">
                    <img 
                      src={getImageUrl(renderedEntry.image)} 
                      alt={renderedEntry.title}
                      className="max-w-md w-full rounded-md border shadow-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground text-center p-4">
              Selecione uma entrada na lista ao lado para ver os detalhes.
            </div>
          )}
        </div>

        {/* Botão Flutuante (FAB) para Mobile colocado fora do container de scroll para fixar na viewport */}
        <button
          onClick={() => setSelectedEntry(null)}
          className={`md:hidden fixed bottom-4 right-4 z-50 flex items-center gap-2 text-sm font-semibold text-primary/95 bg-secondary hover:bg-secondary/80 px-4 py-3 rounded-md shadow-2xl border border-muted transition-all duration-300 ease-out active:scale-95 ${
            showFloatingBack && selectedEntry
              ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' 
              : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
          }`}
        >
          ← Voltar para a lista
        </button>
    </div>
  )
}
