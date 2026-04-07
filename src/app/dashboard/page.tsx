export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">Visão Geral</h1>
      <p className="text-muted-foreground mt-2">
        Bem-vindo ao painel administrativo.
      </p>
      
      {/* Aqui depois você pode colocar Cards de estatísticas, gráficos, etc. */}
      <div className="mt-8 rounded-lg border border-dashed p-8 text-center">
        <p className="text-sm text-muted-foreground">Conteúdo inicial do dashboard...</p>
      </div>
    </div>
  )
}
