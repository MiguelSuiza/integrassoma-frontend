'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ClipboardList, Loader2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PlantillaForm } from '@/components/operaciones/checklists/plantilla-form'
import { checklistService } from '@/services/checklistService'
import { PlantillaResponseDto } from '@/types/operaciones/checklists'
import { toast } from 'sonner'

export default function EditarPlantillaPage() {
  const params = useParams()
  const router = useRouter()
  const id = Number(params.id)
  
  const [plantilla, setPlantilla] = React.useState<PlantillaResponseDto | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    if (!id || isNaN(id)) {
      toast.error('ID de plantilla inválido')
      router.push('/operaciones/checklists')
      return
    }

    const fetchPlantilla = async () => {
      try {
        setIsLoading(true)
        const response = await checklistService.getById(id)
        if (response.data) {
          setPlantilla(response.data)
        } else {
          toast.error('Plantilla no encontrada')
          router.push('/operaciones/checklists')
        }
      } catch (error) {
        console.error('Error fetching plantilla:', error)
        toast.error('Ocurrió un error al cargar los datos de la plantilla.')
        router.push('/operaciones/checklists')
      } finally {
        setIsLoading(false)
      }
    }

    fetchPlantilla()
  }, [id, router])

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p>Cargando información de la plantilla...</p>
        </div>
      </div>
    )
  }

  if (!plantilla) return null

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto w-full">
      <div className="flex items-center gap-4 mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.push('/operaciones/checklists')}
          className="rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-xl">
            <ClipboardList className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
              Editar Plantilla
            </h2>
            <p className="text-sm text-muted-foreground">
              Actualiza la información y las preguntas de la plantilla.
            </p>
          </div>
        </div>
      </div>

      <PlantillaForm initialData={plantilla} />
    </div>
  )
}
