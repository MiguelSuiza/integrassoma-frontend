'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { AtsForm } from '@/components/ats/ats-form'
import { mapAtsResponseToForm } from '@/lib/validations/ats-schema'
import { atsService } from '@/services/atsService'
import { Loader2 } from 'lucide-react'

export default function EditarAtsPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const resolvedParams = React.use(params)
  const [initialData, setInitialData] = React.useState<any>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const id = parseInt(resolvedParams.id)
        if (isNaN(id)) {
          router.push('/operaciones/ats')
          return
        }
        
        const res = await atsService.getById(id)
        if (res.data) {
          setInitialData(mapAtsResponseToForm(res.data))
        } else {
          router.push('/operaciones/ats')
        }
      } catch (error) {
        console.error('Error fetching ATS', error)
        router.push('/operaciones/ats')
      } finally {
        setIsLoading(false)
      }
    }
    fetchData()
  }, [resolvedParams.id, router])

  const onSubmit = async (data: any) => {
    try {
      setIsSaving(true)
      await atsService.update(parseInt(resolvedParams.id), data)
      router.push('/operaciones/ats')
      router.refresh()
    } catch (error) {
      console.error('Error updating ATS', error)
      alert('Ocurrió un error al intentar actualizar el ATS.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 min-h-[400px]">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground text-lg">Cargando información del ATS...</p>
      </div>
    )
  }

  if (!initialData) {
    return null 
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto w-full">
      <AtsForm onSubmit={onSubmit} isLoading={isSaving} initialData={initialData} />
    </div>
  )
}
