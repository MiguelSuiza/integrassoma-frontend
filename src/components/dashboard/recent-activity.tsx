import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const recentData = [
  { name: 'Carlos Ruiz', role: 'Supervisor', action: 'Reportó condición subestándar', time: 'Hace 2h', initials: 'CR' },
  { name: 'Ana Silva', role: 'Prevencionista', action: 'Completó ATS - Zona Sur', time: 'Hace 4h', initials: 'AS' },
  { name: 'Luis Gómez', role: 'Operario', action: 'Aprobó inducción HSE', time: 'Hace 5h', initials: 'LG' },
  { name: 'María Paz', role: 'Médico Ocupacional', action: 'Registró 5 EMOs', time: 'Hace 1 día', initials: 'MP' },
]

export function RecentActivity() {
  return (
    <div className="space-y-8">
      {recentData.map((item, i) => (
        <div key={i} className="flex items-center">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-primary font-medium">{item.initials}</AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">{item.name}</p>
            <p className="text-sm text-muted-foreground">{item.action}</p>
          </div>
          <div className="ml-auto font-medium text-xs text-muted-foreground">
            {item.time}
          </div>
        </div>
      ))}
    </div>
  )
}
