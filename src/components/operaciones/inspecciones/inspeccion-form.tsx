'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Loader2, Save, X, CheckSquare } from 'lucide-react'
import { inspeccionService } from '@/services/inspeccionService'
import { checklistService } from '@/services/checklistService'
import { obraService } from '@/services/obraService'
import { trabajadorService } from '@/services/trabajadorService'
import { InspeccionCreateDto, InspeccionUpdateDto, InspeccionResponseDto, PlantillaResponseDto, PreguntaPlantilla, RespuestaInspeccion } from '@/types/operaciones/checklists'
import { Obra } from '@/types/obra'
import { Trabajador } from '@/types/trabajador'
import { toast } from 'sonner'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

interface FormData {
  plantillaId: string
  obraId: string
  trabajadorId: string
  fechaInspeccion: string
  resultado: string
  observacionesGenerales: string
  respuestas: Record<string, string | boolean>
  observaciones: Record<string, string>
  responsables: Record<string, string>
  fechasEjecucion: Record<string, string>
}

interface InspeccionFormProps {
  initialData?: InspeccionResponseDto
}

export function InspeccionForm({ initialData }: InspeccionFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [plantillas, setPlantillas] = React.useState<PlantillaResponseDto[]>([])
  const [obras, setObras] = React.useState<Obra[]>([])
  const [trabajadores, setTrabajadores] = React.useState<Trabajador[]>([])
  
  const [selectedPlantilla, setSelectedPlantilla] = React.useState<PlantillaResponseDto | null>(null)
  const [preguntas, setPreguntas] = React.useState<PreguntaPlantilla[]>([])

  const { control, handleSubmit, register, watch, formState: { errors }, resetField, setValue } = useForm<FormData>({
    defaultValues: {
      plantillaId: initialData?.plantillaId.toString() || '',
      obraId: initialData?.obraId.toString() || '',
      trabajadorId: initialData?.trabajadorId.toString() || '',
      fechaInspeccion: initialData?.fechaInspeccion ? initialData.fechaInspeccion.split('T')[0] : new Date().toISOString().split('T')[0],
      resultado: initialData?.resultado || '',
      observacionesGenerales: initialData?.observacionesGenerales || '',
      respuestas: {},
      observaciones: {},
      responsables: {},
      fechasEjecucion: {}
    }
  })

  const watchPlantillaId = watch('plantillaId')
  const watchRespuestas = watch('respuestas')

  React.useEffect(() => {
    if (Object.keys(watchRespuestas).length > 0) {
      const values = Object.values(watchRespuestas).map(v => String(v).toLowerCase())
      
      const hasRechazado = values.some(v => ['no', 'malo', 'rechazado', 'deficiente'].includes(v))
      
      if (hasRechazado) {
        setValue('resultado', 'Rechazado')
      } else {
        setValue('resultado', 'Aprobado')
      }
    }
  }, [watchRespuestas, setValue])

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [resPlantillas, resObras, resTrabajadores] = await Promise.all([
          checklistService.list(),
          obraService.getAll(),
          trabajadorService.getAll()
        ])
        
        // Filter only active templates
        const activas = (resPlantillas || []).filter(p => p.estado)
        setPlantillas(activas)
        setObras(resObras.data || [])
        setTrabajadores(resTrabajadores.data || [])
      } catch (error) {
        console.error('Error fetching data for form', error)
        toast.error('Ocurrió un error al cargar los datos del formulario.')
      }
    }
    fetchData()
  }, [])

  React.useEffect(() => {
    if (watchPlantillaId) {
      const plantilla = plantillas.find(p => p.id.toString() === watchPlantillaId)
      if (plantilla) {
        setSelectedPlantilla(plantilla)
        try {
          const parsed = JSON.parse(plantilla.estructuraJson) as PreguntaPlantilla[]
          setPreguntas(parsed)
          
          if (initialData && initialData.plantillaId.toString() === watchPlantillaId && Object.keys(watch('respuestas')).length === 0) {
            // Load initial responses
            const initialRespuestas = JSON.parse(initialData.respuestasJson || '[]') as RespuestaInspeccion[]
            const respObj: Record<string, string | boolean> = {}
            const obsObj: Record<string, string> = {}
            const respExecObj: Record<string, string> = {}
            const fechExecObj: Record<string, string> = {}
            initialRespuestas.forEach(r => {
              respObj[r.preguntaId.toString()] = r.respuesta
              if (r.observacion) obsObj[r.preguntaId.toString()] = r.observacion
              if (r.responsableEjecucion) respExecObj[r.preguntaId.toString()] = r.responsableEjecucion
              if (r.fechaEjecucion) fechExecObj[r.preguntaId.toString()] = r.fechaEjecucion
            })
            setValue('respuestas', respObj)
            setValue('observaciones', obsObj)
            setValue('responsables', respExecObj)
            setValue('fechasEjecucion', fechExecObj)
          } else if (!initialData || initialData.plantillaId.toString() !== watchPlantillaId) {
            // Reset answers only if we manually changed the template
            const resetRespObj: Record<string, string> = {}
            const resetObsObj: Record<string, string> = {}
            const resetRespExecObj: Record<string, string> = {}
            const resetFechExecObj: Record<string, string> = {}
            const currentDate = new Date().toISOString().split('T')[0]
            parsed.forEach(p => {
              resetRespObj[p.id.toString()] = p.tipo === 'booleano' ? 'Sí' : ''
              resetObsObj[p.id.toString()] = ''
              resetRespExecObj[p.id.toString()] = ''
              resetFechExecObj[p.id.toString()] = currentDate
            })
            setValue('respuestas', resetRespObj)
            setValue('observaciones', resetObsObj)
            setValue('responsables', resetRespExecObj)
            setValue('fechasEjecucion', resetFechExecObj)
          }
        } catch (e) {
          console.error('Error parsing plantilla JSON', e)
          setPreguntas([])
        }
      }
    } else {
      setSelectedPlantilla(null)
      setPreguntas([])
    }
  }, [watchPlantillaId, plantillas, setValue, initialData])

  const onSubmit = async (data: FormData) => {
    try {
      setIsSubmitting(true)
      
      const respuestasArray: RespuestaInspeccion[] = preguntas.map(p => ({
        preguntaId: p.id,
        pregunta: p.pregunta,
        respuesta: String(data.respuestas[p.id.toString()] || ''),
        observacion: data.observaciones[p.id.toString()] || '',
        responsableEjecucion: data.responsables[p.id.toString()] || '',
        fechaEjecucion: data.fechasEjecucion[p.id.toString()] || ''
      }))

      const payload = {
        plantillaId: Number(data.plantillaId),
        obraId: Number(data.obraId),
        trabajadorId: Number(data.trabajadorId),
        fechaInspeccion: data.fechaInspeccion,
        respuestasJson: JSON.stringify(respuestasArray),
        resultado: data.resultado,
        observacionesGenerales: data.observacionesGenerales || ""
      }

      if (initialData) {
        await inspeccionService.update(initialData.id, { ...payload, id: initialData.id })
        toast.success('Inspección actualizada correctamente.')
      } else {
        await inspeccionService.create(payload as InspeccionCreateDto)
        toast.success('Inspección registrada correctamente.')
      }
      
      router.push('/operaciones/inspecciones')
    } catch (error) {
      console.error('Error saving inspeccion', error)
      toast.error('Ocurrió un error al guardar la inspección.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card className="rounded-2xl border shadow-sm">
        <CardHeader>
          <CardTitle>Datos de la Inspección</CardTitle>
          <CardDescription>Información general sobre dónde y quién realiza la inspección.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="fechaInspeccion">Fecha de Inspección <span className="text-red-500">*</span></Label>
              <Input 
                id="fechaInspeccion" 
                type="date"
                {...register('fechaInspeccion', { required: 'La fecha es obligatoria' })}
                className="rounded-xl"
              />
              {errors.fechaInspeccion && <p className="text-sm text-red-500">{errors.fechaInspeccion.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Plantilla de Checklist <span className="text-red-500">*</span></Label>
              <Controller
                control={control}
                name="plantillaId"
                rules={{ required: 'Seleccione una plantilla' }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Seleccione una plantilla" />
                    </SelectTrigger>
                    <SelectContent>
                      {plantillas.map(p => (
                        <SelectItem key={p.id} value={p.id.toString()}>{p.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.plantillaId && <p className="text-sm text-red-500">{errors.plantillaId.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Obra/Proyecto <span className="text-red-500">*</span></Label>
              <Controller
                control={control}
                name="obraId"
                rules={{ required: 'Seleccione una obra' }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Seleccione una obra" />
                    </SelectTrigger>
                    <SelectContent>
                      {obras.map(o => (
                        <SelectItem key={o.id} value={o.id.toString()}>{o.nombre}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.obraId && <p className="text-sm text-red-500">{errors.obraId.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Inspector/Trabajador <span className="text-red-500">*</span></Label>
              <Controller
                control={control}
                name="trabajadorId"
                rules={{ required: 'Seleccione el trabajador' }}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="rounded-xl">
                      <SelectValue placeholder="Seleccione un trabajador" />
                    </SelectTrigger>
                    <SelectContent>
                      {trabajadores.map(t => (
                        <SelectItem key={t.id} value={t.id.toString()}>{t.nombres} {t.apellidos}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.trabajadorId && <p className="text-sm text-red-500">{errors.trabajadorId.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedPlantilla && preguntas.length > 0 && (
        <Card className="rounded-2xl border shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-primary" />
              Checklist: {selectedPlantilla.nombre}
            </CardTitle>
            {selectedPlantilla.descripcion && (
              <CardDescription>{selectedPlantilla.descripcion}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {preguntas.map((pregunta, index) => (
              <div key={pregunta.id} className="p-4 rounded-xl border bg-muted/10 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <Label className="text-base">
                    {index + 1}. {pregunta.pregunta} {pregunta.requerido && <span className="text-red-500">*</span>}
                  </Label>
                </div>

                <div className="pt-2">
                  {pregunta.tipo === 'booleano' && (
                    <Controller
                      control={control}
                      name={`respuestas.${pregunta.id}`}
                      rules={{ required: pregunta.requerido ? 'Este campo es obligatorio' : false }}
                      render={({ field }) => (
                        <RadioGroup 
                          onValueChange={field.onChange} 
                          value={field.value ? String(field.value) : undefined}
                          className="flex flex-col sm:flex-row gap-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Sí" id={`p-${pregunta.id}-si`} />
                            <Label htmlFor={`p-${pregunta.id}-si`} className="cursor-pointer">Sí</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="No" id={`p-${pregunta.id}-no`} />
                            <Label htmlFor={`p-${pregunta.id}-no`} className="cursor-pointer">No</Label>
                          </div>
                        </RadioGroup>
                      )}
                    />
                  )}

                  {pregunta.tipo === 'texto' && (
                    <Controller
                      control={control}
                      name={`respuestas.${pregunta.id}`}
                      rules={{ required: pregunta.requerido ? 'Este campo es obligatorio' : false }}
                      render={({ field }) => (
                        <Input 
                          placeholder="Ingrese su respuesta..."
                          value={field.value as string || ''}
                          onChange={field.onChange}
                          className="rounded-xl"
                        />
                      )}
                    />
                  )}

                  {pregunta.tipo === 'opciones' && pregunta.opciones && (
                    <Controller
                      control={control}
                      name={`respuestas.${pregunta.id}`}
                      rules={{ required: pregunta.requerido ? 'Este campo es obligatorio' : false }}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value as string}>
                          <SelectTrigger className="rounded-xl">
                            <SelectValue placeholder="Seleccione una opción" />
                          </SelectTrigger>
                          <SelectContent>
                            {pregunta.opciones!.map((opt, i) => (
                              <SelectItem key={i} value={opt}>{opt}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  )}
                  {errors.respuestas?.[pregunta.id] && (
                    <p className="text-sm text-red-500 mt-2">{errors.respuestas[pregunta.id]?.message as string}</p>
                  )}
                </div>

                <div className="pt-2">
                  <Controller
                    control={control}
                    name={`observaciones.${pregunta.id}`}
                    render={({ field }) => (
                      <Input 
                        placeholder="Observación / Hallazgo (opcional)..."
                        value={field.value || ''}
                        onChange={field.onChange}
                        className="rounded-xl bg-background text-sm"
                      />
                    )}
                  />
                </div>
                
                <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Responsable ejecución</Label>
                    <Controller
                      control={control}
                      name={`responsables.${pregunta.id}`}
                      render={({ field }) => (
                        <Input 
                          placeholder="Responsable de ejecución..."
                          value={field.value || ''}
                          onChange={field.onChange}
                          className="rounded-xl bg-background text-sm"
                        />
                      )}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Fecha ejecución</Label>
                    <Controller
                      control={control}
                      name={`fechasEjecucion.${pregunta.id}`}
                      render={({ field }) => (
                        <Input 
                          type="date"
                          value={field.value || ''}
                          onChange={field.onChange}
                          className="rounded-xl bg-background text-sm"
                        />
                      )}
                    />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl border shadow-sm">
        <CardHeader>
          <CardTitle>Conclusión</CardTitle>
          <CardDescription>Resultado final de la inspección y observaciones generales.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Resultado de la Inspección <span className="text-red-500">*</span></Label>
            <Controller
              control={control}
              name="resultado"
              rules={{ required: 'El resultado es obligatorio' }}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Seleccione el resultado final" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aprobado">Aprobado (Operativo)</SelectItem>
                    <SelectItem value="Rechazado">Rechazado (Inoperativo / Peligro)</SelectItem>
                    <SelectItem value="Con Observaciones">Aprobado con Observaciones</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.resultado && <p className="text-sm text-red-500">{errors.resultado.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="observacionesGenerales">Observaciones Generales</Label>
            <Textarea 
              id="observacionesGenerales" 
              placeholder="Detalle cualquier hallazgo importante, recomendación o medida correctiva a tomar..." 
              {...register('observacionesGenerales')}
              className="rounded-xl min-h-[100px]"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3 pt-4 pb-12">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => router.push('/operaciones/inspecciones')}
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
          {initialData ? 'Actualizar Inspección' : 'Finalizar y Guardar Inspección'}
        </Button>
      </div>
    </form>
  )
}
