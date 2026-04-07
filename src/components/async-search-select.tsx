"use client"

import { useState, useEffect, useRef } from "react"
import api from "@/services/api"
import { Loader2, Plus, X, Check } from "lucide-react" // <--- Adicionado o Check
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

const EMPTY_ARRAY: any[] = []

interface AsyncSearchSelectProps {
  apiRoute: string
  dataKey: string
  placeholder?: string
  multiple?: boolean
  value: any
  onChange: (value: any) => void
  onCreateNew: () => void
  defaultSearch?: string 
  preloadedOptions?: any[] 
}

export function AsyncSearchSelect({
  apiRoute,
  dataKey,
  placeholder = "Buscar...",
  multiple = false,
  value,
  onChange,
  onCreateNew,
  defaultSearch = "",       
  preloadedOptions = EMPTY_ARRAY   
}: AsyncSearchSelectProps) {
  
const [search, setSearch] = useState(defaultSearch)
  const [options, setOptions] = useState<any[]>([]) 
  
  const [knownOptions, setKnownOptions] = useState<any[]>(preloadedOptions) 
  
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!multiple) setSearch(defaultSearch)
  }, [defaultSearch, multiple])

  // 3. EFFECT OTIMIZADO: Só atualiza o estado se realmente houver um item novo
  useEffect(() => {
    setKnownOptions(prev => {
      let hasChanges = false
      const map = new Map(prev.map(item => [item.id, item]))
      
      options.forEach(opt => {
        if (!map.has(opt.id)) { map.set(opt.id, opt); hasChanges = true; }
      })
      preloadedOptions.forEach(opt => {
        if (!map.has(opt.id)) { map.set(opt.id, opt); hasChanges = true; }
      })

      // Se não tem nada de novo, devolvemos a mesma referência (prev) para abortar o re-render!
      return hasChanges ? Array.from(map.values()) : prev 
    })
  }, [options, preloadedOptions])
  
  useEffect(() => {
    const fetchOptions = async () => {
      setIsLoading(true)
      try {
        const response = await api.get(`${apiRoute}?search=${search}&limit=10`)
        setOptions(response.data[dataKey] || [])
      } catch (error) {
        console.error("Erro na busca", error)
      } finally {
        setIsLoading(false)
      }
    }

    const timeoutId = setTimeout(() => {
      if (isOpen) fetchOptions()
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [search, apiRoute, dataKey, isOpen])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSelect = (option: any) => {
    if (multiple) {
      const currentValues = Array.isArray(value) ? value : []
      if (!currentValues.includes(option.id)) {
        onChange([...currentValues, option.id])
      } else {
        // Se clicar em um que já está selecionado, ele desmarca (toggle)
        handleRemove(option.id)
      }
    } else {
      onChange(option.id)
      setSearch(option.name) 
      setIsOpen(false)
    }
  }

  const handleRemove = (idToRemove: number) => {
    if (multiple) {
      onChange((value as number[]).filter(id => id !== idToRemove))
    }
  }

  // Usa a "memória" (knownOptions) para as badges, garantindo que o nome não suma ao buscar outra coisa
  const selectedOptions = multiple 
    ? knownOptions.filter(opt => (value as number[]).includes(opt.id))
    : []

  const MAX_BADGES_VISIBLE = 6; 
  const badgesToShow = multiple && Array.isArray(value)
    ? selectedOptions.slice(0, MAX_BADGES_VISIBLE)
    : [];
  const remainingBadgesCount = multiple && Array.isArray(value)
    ? selectedOptions.length - MAX_BADGES_VISIBLE
    : 0;

  // Organiza as opções que vão aparecer no Dropdown
  let displayOptions = [...options];
  
  // Se não estiver buscando nada, injeta as opções selecionadas no topo da lista
  if (!search && multiple && Array.isArray(value)) {
    const selectedNotRetrieved = selectedOptions.filter(
      (selOpt) => !displayOptions.find((o) => o.id === selOpt.id)
    );
    displayOptions = [...selectedNotRetrieved, ...displayOptions];
  }

  return (
    <div className="relative w-full" ref={wrapperRef}>
      
      <div 
        className={cn(
          "flex min-h-10 w-full flex-wrap gap-1.5 items-center rounded-md border border-input bg-background px-3 py-1.5 text-sm ring-offset-background transition-colors",
          isOpen && "ring-2 ring-ring ring-offset-2",
          "cursor-text"
        )}
        onClick={() => {
          wrapperRef.current?.querySelector('input')?.focus()
        }}
      >
        {multiple && Array.isArray(value) && badgesToShow.map((opt) => (
          <Badge key={opt.id} variant="secondary" className="flex items-center gap-1.5 shrink-0 px-2 py-0.5 text-xs font-medium">
            {opt.name}
            <button 
              type="button" 
              onClick={(e) => {
                e.stopPropagation();
                handleRemove(opt.id);
              }} 
              className="hover:text-destructive -mr-1"
            >
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}

        {remainingBadgesCount > 0 && (
          <Badge variant="secondary" className="font-semibold shrink-0 cursor-help" title={`+ ${remainingBadgesCount} categorias ocultas`}>
            +{remainingBadgesCount}
          </Badge>
        )}

        <input
          type="text"
          placeholder={multiple && value.length > 0 ? "" : placeholder}
          value={search}
          className="flex-1 min-w-[100px] bg-transparent outline-none p-0 text-sm placeholder:text-muted-foreground"
          onChange={(e) => {
            setSearch(e.target.value)
            if (!multiple) onChange("") 
          }}
          onFocus={() => setIsOpen(true)}
        />
      </div>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in fade-in-80 zoom-in-95">
          <ScrollArea className="h-48">
            <div className="p-1">
              {isLoading ? (
                <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Buscando...
                </div>
              ) : displayOptions.length === 0 ? (
                <div className="py-4 text-center text-sm text-muted-foreground">
                  Nenhum resultado encontrado.
                </div>
              ) : (
                displayOptions.map((option) => {
                  // Verifica se a opção atual está selecionada
                  const isSelected = multiple 
                    ? Array.isArray(value) && value.includes(option.id)
                    : value === option.id;

                  return (
                    <div
                      key={option.id}
                      onClick={() => handleSelect(option)}
                      className={cn(
                        "relative flex w-full cursor-pointer select-none items-center justify-between rounded-sm py-1.5 px-2 text-sm outline-none hover:bg-accent hover:text-accent-foreground",
                        // Fundo levemente diferente se estiver selecionado
                        isSelected && "bg-accent/50 text-accent-foreground font-medium"
                      )}
                    >
                      {option.name}
                      {/* Ícone de check para facilitar a visualização */}
                      {isSelected && <Check className="h-4 w-4" />}
                    </div>
                  )
                })
              )}
            </div>
          </ScrollArea>
          
          <div className="border-t p-1">
            <Button 
              type="button" 
              variant="ghost" 
              className="w-full justify-start text-sm text-primary hover:text-primary"
              onClick={() => {
                setIsOpen(false)
                onCreateNew()
              }}
            >
              <Plus className="mr-2 h-4 w-4" /> Criar novo
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
