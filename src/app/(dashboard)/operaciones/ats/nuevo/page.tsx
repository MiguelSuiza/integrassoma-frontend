'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { AtsForm } from '@/components/ats/ats-form'
import { atsService } from '@/services/atsService'

export default function NuevoAtsPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true)
      const response = await atsService.create(data)
      alert(`ATS Creado Exitosamente con ID: ${response.data}`)
      // router.push('/operaciones/ats') // Descomentar cuando exista la tabla
    } catch (error: any) {
      console.error('Error al crear ATS:', error)
      alert('Hubo un error al crear el ATS. Verifique la consola.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex-1 space-y-6 p-4 md:p-8 pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <AtsForm onSubmit={handleSubmit} isLoading={isSubmitting} />
    </div>
  )
}
