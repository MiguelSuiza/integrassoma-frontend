'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Menu, LayoutDashboard, Settings, ShieldAlert, HardHat, TriangleAlert, Stethoscope, GraduationCap, ChevronDown, LogOut } from 'lucide-react'

const MENU_ITEMS = [
  { title: 'Dashboard', icon: LayoutDashboard, href: '/' },
  { title: 'Configuración', icon: Settings, submenus: [{ title: 'Empresas', href: '/configuracion/empresas' }, { title: 'Obras / Sedes', href: '/configuracion/obras' }, { title: 'Trabajadores', href: '/configuracion/trabajadores' }, { title: 'Usuarios y Permisos', href: '/configuracion/usuarios' }] },
  { title: 'Prevención y Riesgos', icon: ShieldAlert, submenus: [{ title: 'Matriz IPERC', href: '/prevencion/iperc' }, { title: 'Aspectos Ambientales', href: '/prevencion/aspectos-ambientales' }, { title: 'Programas Anuales', href: '/prevencion/programas' }] },
  { title: 'Operaciones en Campo', icon: HardHat, submenus: [{ title: 'ATS', href: '/operaciones/ats' }, { title: 'Permisos (PTAR)', href: '/operaciones/ptar' }, { title: 'Plantillas Checklist', href: '/operaciones/checklists' }, { title: 'Inspecciones', href: '/operaciones/inspecciones' }] },
  { title: 'Incidentes y Hallazgos', icon: TriangleAlert, submenus: [{ title: 'Reporte Actos/Condiciones', href: '/incidentes/reportes' }, { title: 'Investigación Accidentes', href: '/incidentes/investigacion' }, { title: 'No Conformidades', href: '/incidentes/ncr' }] },
  { title: 'Salud Ocupacional', icon: Stethoscope, submenus: [{ title: 'Exámenes Médicos (EMO)', href: '/salud/emo' }, { title: 'Descansos Médicos', href: '/salud/descansos' }] },
  { title: 'Capacitaciones', icon: GraduationCap, submenus: [{ title: 'Charlas de 5 Minutos', href: '/capacitaciones/charlas' }, { title: 'Inducciones', href: '/capacitaciones/inducciones' }] },
]

export function MobileMenu() {
  const pathname = usePathname()
  const [openMenus, setOpenMenus] = React.useState<Record<string, boolean>>({})
  const [isOpen, setIsOpen] = React.useState(false)

  const toggleMenu = (title: string) => setOpenMenus((prev) => ({ ...prev, [title]: !prev[title] }))

  // Cerrar el sheet al navegar en resoluciones móviles
  React.useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Abrir menú</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 flex flex-col p-0">
        <SheetTitle className="sr-only">Menú de Navegación</SheetTitle>
        <SheetDescription className="sr-only">Accede a los módulos de IntegraSSOMA</SheetDescription>
        
        <div className="flex h-16 items-center border-b px-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <ShieldAlert className="h-6 w-6 text-primary" /><span>IntegraSSOMA</span>
          </Link>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 scrollbar-thin">
          <nav className="grid gap-1 px-4 text-sm font-medium">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon
              const isMenuOpen = openMenus[item.title]
              if (!item.submenus) {
                const isActive = pathname === item.href
                return (
                  <Link key={item.title} href={item.href || '#'} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-primary'}`}>
                    <Icon className="h-5 w-5" />{item.title}
                  </Link>
                )
              }
              return (
                <div key={item.title} className="flex flex-col gap-1">
                  <button onClick={() => toggleMenu(item.title)} className="flex items-center justify-between rounded-lg px-3 py-2.5 text-muted-foreground transition-all hover:bg-muted hover:text-primary">
                    <div className="flex items-center gap-3"><Icon className="h-5 w-5" /><span>{item.title}</span></div>
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isMenuOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isMenuOpen && (
                    <div className="ml-9 flex flex-col gap-1 border-l-2 border-muted pl-2">
                      {item.submenus.map((sub) => {
                        const isSubActive = pathname === sub.href
                        return (
                          <Link key={sub.title} href={sub.href} className={`rounded-md px-3 py-2 text-sm transition-all ${isSubActive ? 'bg-primary/10 text-primary font-semibold' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                            {sub.title}
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>
        </div>

        <div className="border-t p-4">
          <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">JP</div>
            <div className="flex flex-col overflow-hidden">
              <span className="truncate text-sm font-semibold">Juan Pérez</span>
              <span className="truncate text-xs text-muted-foreground">Supervisor HSE</span>
            </div>
          </div>
          <button className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-all hover:bg-red-500/10">
            <LogOut className="h-5 w-5" />Cerrar Sesión
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
