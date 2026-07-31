import * as React from 'react'
import { ClipboardList } from 'lucide-react'
import { PlantillaForm } from '@/components/operaciones/checklists/plantilla-form'

export default function NuevaPlantillaPage() {
  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto w-full">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-primary/10 rounded-xl">
          <ClipboardList className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
            Nueva Plantilla
          </h2>
          <p className="text-sm text-muted-foreground">
            Crea una nueva estructura de preguntas para inspecciones pre-uso.
          </p>
        </div>
      </div>

      <PlantillaForm />
    </div>
  )
}
