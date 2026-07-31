'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Plus, Trash2, GripVertical, Loader2, Save, X } from 'lucide-react'
import { checklistService } from '@/services/checklistService'
import { PlantillaCreateDto, PlantillaResponseDto, PreguntaPlantilla } from '@/types/operaciones/checklists'
import { toast } from 'sonner'

interface PlantillaFormProps {
  initialData?: PlantillaResponseDto
}

interface FormData {
  nombre: string
  descripcion: string
  estado: boolean
  preguntas: PreguntaPlantilla[]
}

export function PlantillaForm({ initialData }: PlantillaFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const defaultPreguntas: PreguntaPlantilla[] = initialData 
    ? JSON.parse(initialData.estructuraJson) 
    : [{ id: 1, pregunta: '', tipo: 'booleano', requerido: true }]

  const { control, handleSubmit, register, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      nombre: initialData?.nombre || '',
      descripcion: initialData?.descripcion || '',
      estado: initialData ? initialData.estado : true,
      preguntas: defaultPreguntas
    }
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'preguntas'
  })

  const onSubmit = async (data: FormData) => {
    try {
      setIsSubmitting(true)
      
      // Ensure IDs are set sequentially for questions
      const preguntasFinales = data.preguntas.map((p, index) => ({
        ...p,
        id: index + 1
      }))

      const payload = {
        nombre: data.nombre,
        descripcion: data.descripcion,
        estructuraJson: JSON.stringify(preguntasFinales),
        estado: data.estado
      }

      if (initialData) {
        await checklistService.update(initialData.id, { ...payload, id: initialData.id })
        toast.success('Plantilla actualizada correctamente.')
      } else {
        await checklistService.create(payload)
        toast.success('Plantilla creada correctamente.')
      }
      
      router.push('/operaciones/checklists')
    } catch (error) {
      console.error('Error saving plantilla', error)
      toast.error('Ocurrió un error al guardar la plantilla.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card className="rounded-2xl border shadow-sm">
        <CardHeader>
          <CardTitle>Información General</CardTitle>
          <CardDescription>Datos básicos de la plantilla de checklist.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre de la Plantilla <span className="text-red-500">*</span></Label>
            <Input 
              id="nombre" 
              placeholder="Ej. Inspección Pre-uso de Excavadora" 
              {...register('nombre', { required: 'El nombre es obligatorio' })}
              className="rounded-xl"
            />
            {errors.nombre && <p className="text-sm text-red-500">{errors.nombre.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea 
              id="descripcion" 
              placeholder="Descripción opcional sobre el uso de esta plantilla..." 
              {...register('descripcion')}
              className="rounded-xl min-h-[100px]"
            />
          </div>

          {initialData && (
            <div className="flex items-center space-x-2 pt-2">
              <Controller
                control={control}
                name="estado"
                render={({ field: { value, onChange } }) => (
                  <Switch 
                    id="estado" 
                    checked={value} 
                    onCheckedChange={onChange} 
                  />
                )}
              />
              <Label htmlFor="estado" className="cursor-pointer">Plantilla Activa</Label>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Estructura de Preguntas</CardTitle>
            <CardDescription>Define las preguntas que se mostrarán en la inspección.</CardDescription>
          </div>
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => append({ id: 0, pregunta: '', tipo: 'booleano', requerido: true })}
            className="rounded-xl"
          >
            <Plus className="h-4 w-4 mr-2" />
            Agregar Pregunta
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="relative p-4 rounded-xl border bg-muted/20 group">
              <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-move text-muted-foreground hidden sm:block">
                <GripVertical className="h-5 w-5" />
              </div>
              <div className="sm:pl-8 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <Label>Pregunta {index + 1} <span className="text-red-500">*</span></Label>
                    <Input 
                      placeholder="Escribe la pregunta aquí..."
                      {...register(`preguntas.${index}.pregunta` as const, { required: 'La pregunta es obligatoria' })}
                      className="rounded-xl"
                    />
                    {errors.preguntas?.[index]?.pregunta && (
                      <p className="text-sm text-red-500">{errors.preguntas[index]?.pregunta?.message}</p>
                    )}
                  </div>
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 mt-6 rounded-xl"
                    disabled={fields.length === 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tipo de Respuesta</Label>
                    <Controller
                      control={control}
                      name={`preguntas.${index}.tipo`}
                      render={({ field: { onChange, value } }) => (
                        <Select onValueChange={onChange} defaultValue={value}>
                          <SelectTrigger className="rounded-xl">
                            <SelectValue placeholder="Seleccione el tipo" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="booleano">Booleano (Sí/No/N/A)</SelectItem>
                            <SelectItem value="texto">Texto Libre</SelectItem>
                            <SelectItem value="opciones">Opciones Múltiples</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="flex items-center h-full pt-6">
                    <Controller
                      control={control}
                      name={`preguntas.${index}.requerido`}
                      render={({ field: { value, onChange } }) => (
                        <div className="flex items-center space-x-2">
                          <Switch 
                            id={`req-${index}`} 
                            checked={value} 
                            onCheckedChange={onChange} 
                          />
                          <Label htmlFor={`req-${index}`} className="cursor-pointer">¿Es Obligatoria?</Label>
                        </div>
                      )}
                    />
                  </div>
                </div>

                {watch(`preguntas.${index}.tipo`) === 'opciones' && (
                  <div className="space-y-2 pt-2">
                    <Label>Opciones (separadas por comas)</Label>
                    <Controller
                      control={control}
                      name={`preguntas.${index}.opciones`}
                      render={({ field: { onChange, value } }) => (
                        <Input 
                          placeholder="Ej. Bueno, Malo, Regular"
                          value={Array.isArray(value) ? value.join(', ') : ''}
                          onChange={(e) => {
                            const val = e.target.value
                            onChange(val ? val.split(',').map(s => s.trim()) : [])
                          }}
                          className="rounded-xl"
                        />
                      )}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3 pt-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => router.push('/operaciones/checklists')}
          className="rounded-xl"
        >
          <X className="mr-2 h-4 w-4" />
          Cancelar
        </Button>
        <Button 
          type="submit" 
          disabled={isSubmitting}
          className="rounded-xl"
        >
          {isSubmitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {initialData ? 'Actualizar Plantilla' : 'Guardar Plantilla'}
        </Button>
      </div>
    </form>
  )
}
