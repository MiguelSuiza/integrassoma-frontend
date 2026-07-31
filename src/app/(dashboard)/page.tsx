import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { HardHat, TriangleAlert, Users, CheckCircle2 } from 'lucide-react'
import { Overview } from '@/components/dashboard/overview'
import { RecentActivity } from '@/components/dashboard/recent-activity'

export default function DashboardPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hero Banner Azul */}
      <div className="relative overflow-hidden rounded-2xl bg-primary px-8 py-10 text-primary-foreground shadow-lg">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight mb-2">Integra SSOMA</h1>
          <p className="text-primary-foreground/80 text-lg">
            Sistema inteligente de gestión HSE. Monitoriza la seguridad, salud ocupacional y medio ambiente en tiempo real.
          </p>
        </div>
        {/* Decoración de fondo */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute right-20 -bottom-20 h-40 w-40 rounded-full bg-white/10 blur-2xl"></div>
      </div>

      {/* Tarjetas de Métricas (KPIs) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Proyectos Activos</CardTitle>
            <HardHat className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground mt-1">Obras en ejecución</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trabajadores</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+245</div>
            <p className="text-xs text-muted-foreground mt-1">Personal en campo</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Incidentes (Mes)</CardTitle>
            <TriangleAlert className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground mt-1 text-red-500/80">Pendientes de investigación</p>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inspecciones</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <p className="text-xs text-muted-foreground mt-1 text-emerald-500/80">Cumplimiento de checklists</p>
          </CardContent>
        </Card>
      </div>

      {/* Gráficos y Actividad Reciente */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-4 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Historial de Inspecciones</CardTitle>
            <CardDescription>Resumen estadístico de los últimos meses.</CardDescription>
          </CardHeader>
          <CardContent className="pl-0">
            <Overview />
          </CardContent>
        </Card>
        
        <Card className="col-span-1 lg:col-span-3 border-none shadow-sm">
          <CardHeader>
            <CardTitle>Actividad Reciente</CardTitle>
            <CardDescription>Eventos registrados en campo el día de hoy.</CardDescription>
          </CardHeader>
          <CardContent>
            <RecentActivity />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
