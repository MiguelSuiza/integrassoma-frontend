'use client'

import * as React from 'react'
import { useParams, useRouter } from 'next/navigation'
import { CheckSquare, Loader2, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { InspeccionForm } from '@/components/operaciones/inspecciones/inspeccion-form'
import { inspeccionService } from '@/services/inspeccionService'
import { InspeccionResponseDto } from '@/types/operaciones/checklists'
import { toast } from 'sonner'

export default function EditarInspeccionPage() {
  const params = useParams()
  const router = useRouter()
  const id = Number(params.id)
  
  const [inspeccion, setInspeccion] = React.useState<InspeccionResponseDto | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    if (!id || isNaN(id)) {
      toast.error('ID de inspección inválido')
      router.push('/operaciones/inspecciones')
      return
    }

    const fetchInspeccion = async () => {
      try {
        setIsLoading(true)
        const response = await inspeccionService.getById(id)
        if (response.data) {
          setInspeccion(response.data)
        } else {
          toast.error('Inspección no encontrada')
          router.push('/operaciones/inspecciones')
        }
      } catch (error) {
        console.error('Error fetching inspeccion:', error)
        toast.error('Ocurrió un error al cargar los datos de la inspección.')
        router.push('/operaciones/inspecciones')
      } finally {
        setIsLoading(false)
      }
    }

    fetchInspeccion()
  }, [id, router])

  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p>Cargando información de la inspección...</p>
        </div>
      </div>
    )
  }

  if (!inspeccion) return null

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto w-full">
      <div className="flex items-center gap-4 mb-6">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.push('/operaciones/inspecciones')}
          className="rounded-full"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-xl">
            <CheckSquare className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
              Ver / Editar Inspección
            </h2>
            <p className="text-sm text-muted-foreground">
              Visualiza o actualiza los datos de la inspección registrada.
            </p>
          </div>
        </div>
      </div>

      <InspeccionForm initialData={inspeccion} />
    </div>
  )
}
