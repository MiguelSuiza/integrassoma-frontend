import { Sidebar } from '@/components/shared/Sidebar'
import { MobileMenu } from '@/components/shared/MobileMenu'
import { ModeToggle } from '@/components/shared/ModeToggle'
import { Search, Bell } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full bg-muted/20">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center gap-4 border-b bg-background px-6 shadow-sm">
          {/* Menú Móvil */}
          <MobileMenu />
          
          <div className="flex flex-1 items-center gap-4 md:gap-8">
            <form className="hidden md:flex flex-1 max-w-sm items-center gap-2 relative">
              <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Buscar contratista, DNI o proyecto..." className="w-full rounded-lg bg-muted/50 pl-9 focus-visible:bg-background" />
            </form>
          </div>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <Button variant="outline" size="icon" className="relative h-9 w-9 rounded-full">
              <Bell className="h-4 w-4" /><span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-red-600" />
            </Button>
            <div className="h-9 w-9 rounded-full bg-primary/20 md:hidden flex items-center justify-center font-bold text-primary text-sm">JP</div>
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  )
}
