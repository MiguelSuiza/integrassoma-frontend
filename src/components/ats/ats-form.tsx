'use client'

import * as React from 'react'
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { atsSchema, AtsFormValues, mapAtsFormToRequest } from '@/lib/validations/ats-schema'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, Trash2, Save, FileSignature, Users, HardHat, AlertTriangle } from 'lucide-react'
import { useRouter } from 'next/navigation'

// Importaciones para los datos dinámicos
import { obraService } from '@/services/obraService'
import { trabajadorService } from '@/services/trabajadorService'
import { FormCombobox } from '@/components/shared/form-combobox'

export function AtsForm({ onSubmit, isLoading, initialData }: { onSubmit: (data: any) => Promise<void>, isLoading: boolean, initialData?: AtsFormValues }) {
  const router = useRouter()
  const [obras, setObras] = React.useState<{label: string, value: number}[]>([])
  const [trabajadores, setTrabajadores] = React.useState<{label: string, value: number, sublabel: string}[]>([])

  const form = useForm<AtsFormValues>({
    resolver: zodResolver(atsSchema),
    defaultValues: initialData || {
      fecha: new Date(),
      horaInicio: '',
      turno: '',
      ubicacion: '',
      trabajoARealizar: '',
      analisis: [{ pasoSecuencia: 1, descripcionPaso: '', peligros: '', riesgos: '', medidasControl: '' }],
      participantes: [{ trabajadorId: 0 }]
    }
  })

  const { fields: analisisFields, append: appendAnalisis, remove: removeAnalisis } = useFieldArray({ control: form.control, name: 'analisis' })
  const { fields: partFields, append: appendPart, remove: removePart } = useFieldArray({ control: form.control, name: 'participantes' })

  React.useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [resObras, resTrabajadores] = await Promise.all([
          obraService.getAll().catch(() => ({ data: [] })), // Graceful degradation
          trabajadorService.getAll().catch(() => ({ data: [] }))
        ])
        
        if (resObras.data) {
          setObras(resObras.data.map(o => ({ label: o.nombre, value: o.id })))
        }
        if (resTrabajadores.data) {
          setTrabajadores(resTrabajadores.data.map(t => ({ 
            label: `${t.nombres} ${t.apellidos}`, 
            value: t.id, 
            sublabel: `DNI/CE: ${t.dni_ce}` 
          })))
        }
      } catch (error) {
        console.error("Error cargando catálogos", error)
      }
    }
    cargarDatos()
  }, [])

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(mapAtsFormToRequest(v)))} className="space-y-6 pb-24">
      
      <div className="sticky top-0 z-50 flex flex-col sm:flex-row sm:items-center justify-between bg-background/95 backdrop-blur-xl p-4 rounded-2xl shadow-sm border mb-6 gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <FileSignature className="h-6 w-6 text-primary" />
            {initialData ? 'Editar ATS' : 'Nuevo ATS'}
          </h2>
          <p className="text-xs text-muted-foreground hidden md:block">Análisis de Trabajo Seguro en Campo</p>
        </div>
        <div className="flex w-full sm:w-auto gap-2">
          <Button type="button" variant="outline" size="lg" className="rounded-xl px-6 w-full sm:w-auto" onClick={() => router.push('/operaciones/ats')}>
            Cancelar
          </Button>
          <Button type="submit" size="lg" className="rounded-xl shadow-md px-6 w-full sm:w-auto" disabled={isLoading}>
            <Save className="mr-2 h-5 w-5" />
            {isLoading ? 'Guardando...' : (initialData ? 'Actualizar Cambios' : 'Firmar y Guardar')}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full flex flex-col">
        {/* CORRECCIÓN DE CSS: Flex horizontal con overflow en lugar de Grid */}
        <div className="w-full overflow-x-auto pb-2">
          <TabsList className="inline-flex h-auto p-1 bg-muted/50 rounded-2xl gap-1 min-w-max">
            <TabsTrigger value="general" className="rounded-xl py-3 px-6 data-[state=active]:shadow-sm"><HardHat className="h-4 w-4 mr-2"/>General</TabsTrigger>
            <TabsTrigger value="personal" className="rounded-xl py-3 px-6 data-[state=active]:shadow-sm"><Users className="h-4 w-4 mr-2"/>Personal</TabsTrigger>
            <TabsTrigger value="analisis" className="rounded-xl py-3 px-6 data-[state=active]:shadow-sm"><AlertTriangle className="h-4 w-4 mr-2"/>Riesgos</TabsTrigger>
            <TabsTrigger value="participantes" className="rounded-xl py-3 px-6 data-[state=active]:shadow-sm"><Users className="h-4 w-4 mr-2"/>Equipo</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="general" className="mt-4 focus-visible:outline-none focus-visible:ring-0">
          <Card className="border-none shadow-sm rounded-2xl bg-card">
            <CardHeader><CardTitle>Información del Trabajo</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Obra / Sede</Label>
                  <Controller
                    control={form.control}
                    name="obraId"
                    render={({ field }) => (
                      <FormCombobox options={obras} value={field.value} onChange={field.onChange} placeholder="Seleccionar obra..." emptyText="No hay obras." />
                    )}
                  />
                  {form.formState.errors.obraId && <p className="text-xs text-red-500">{form.formState.errors.obraId.message}</p>}
                </div>
                <div className="space-y-2"><Label>Turno</Label><Input placeholder="Ej: Diurno" {...form.register('turno')} className="h-12 rounded-xl bg-muted/30" /></div>
                <div className="space-y-2"><Label>Fecha</Label><Input type="date" {...form.register('fecha', { valueAsDate: true })} className="h-12 rounded-xl bg-muted/30" /></div>
                <div className="space-y-2"><Label>Hora de Inicio</Label><Input type="time" {...form.register('horaInicio')} className="h-12 rounded-xl bg-muted/30" /></div>
              </div>
              <div className="space-y-2"><Label>Ubicación Específica</Label><Input {...form.register('ubicacion')} className="h-12 rounded-xl bg-muted/30" /></div>
              <div className="space-y-2"><Label>Trabajo a Realizar</Label><Textarea {...form.register('trabajoARealizar')} className="min-h-[100px] rounded-xl bg-muted/30" /></div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="personal" className="mt-4 focus-visible:outline-none focus-visible:ring-0">
          <Card className="border-none shadow-sm rounded-2xl bg-card">
            <CardHeader><CardTitle>Responsables en Campo</CardTitle></CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Jefe de Grupo</Label>
                <Controller
                  control={form.control}
                  name="jefeGrupoId"
                  render={({ field }) => (
                    <FormCombobox options={trabajadores} value={field.value} onChange={field.onChange} placeholder="Buscar trabajador..." />
                  )}
                />
                {form.formState.errors.jefeGrupoId && <p className="text-xs text-red-500">{form.formState.errors.jefeGrupoId.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Supervisor SSO</Label>
                <Controller
                  control={form.control}
                  name="supervisorSsoId"
                  render={({ field }) => (
                    <FormCombobox options={trabajadores} value={field.value} onChange={field.onChange} placeholder="Buscar trabajador..." />
                  )}
                />
                {form.formState.errors.supervisorSsoId && <p className="text-xs text-red-500">{form.formState.errors.supervisorSsoId.message}</p>}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analisis" className="mt-4 space-y-4 focus-visible:outline-none focus-visible:ring-0">
          {analisisFields.map((field, index) => (
            <Card key={field.id} className="border border-muted-foreground/20 shadow-sm rounded-2xl overflow-hidden">
              <div className="bg-muted/40 p-4 flex justify-between items-center border-b">
                <h4 className="font-semibold text-primary">Paso {index + 1}</h4>
                {analisisFields.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => removeAnalisis(index)} className="text-red-500 hover:bg-red-500/10"><Trash2 className="h-5 w-5" /></Button>}
              </div>
              <CardContent className="p-4 grid md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2"><Label>Descripción</Label><Textarea {...form.register(`analisis.${index}.descripcionPaso`)} className="rounded-xl" /></div>
                <div className="space-y-2"><Label className="text-amber-600">Peligros</Label><Textarea {...form.register(`analisis.${index}.peligros`)} className="rounded-xl border-amber-200" /></div>
                <div className="space-y-2"><Label className="text-red-600">Riesgos</Label><Textarea {...form.register(`analisis.${index}.riesgos`)} className="rounded-xl border-red-200" /></div>
                <div className="space-y-2 md:col-span-2"><Label className="text-emerald-600">Medidas de Control</Label><Textarea {...form.register(`analisis.${index}.medidasControl`)} className="rounded-xl border-emerald-200" /></div>
              </CardContent>
            </Card>
          ))}
          <Button type="button" variant="outline" onClick={() => appendAnalisis({ pasoSecuencia: 0, descripcionPaso: '', peligros: '', riesgos: '', medidasControl: '' })} className="w-full h-14 rounded-2xl border-dashed border-2 text-base"><Plus className="mr-2 h-5 w-5" /> Agregar Paso</Button>
        </TabsContent>

        <TabsContent value="participantes" className="mt-4 space-y-4 focus-visible:outline-none focus-visible:ring-0">
           {partFields.map((field, index) => (
             <div key={field.id} className="flex flex-col sm:flex-row sm:items-end gap-4 p-4 rounded-2xl border bg-card">
               <div className="flex-1 space-y-2">
                 <Label>Trabajador</Label>
                 <Controller
                   control={form.control}
                   name={`participantes.${index}.trabajadorId`}
                   render={({ field }) => (
                     <FormCombobox options={trabajadores} value={field.value} onChange={field.onChange} placeholder="Buscar integrante..." />
                   )}
                 />
                 {form.formState.errors.participantes?.[index]?.trabajadorId && <p className="text-xs text-red-500">{form.formState.errors.participantes[index]?.trabajadorId?.message}</p>}
               </div>
               {partFields.length > 1 && <Button type="button" variant="destructive" onClick={() => removePart(index)} className="h-12 rounded-xl w-full sm:w-auto"><Trash2 className="h-5 w-5 sm:mr-0 mr-2" /> <span className="sm:hidden">Eliminar</span></Button>}
             </div>
           ))}
           <Button type="button" variant="outline" onClick={() => appendPart({ trabajadorId: 0 })} className="w-full h-14 rounded-2xl border-dashed border-2 text-base"><Plus className="mr-2 h-5 w-5" /> Agregar Trabajador</Button>
        </TabsContent>
      </Tabs>
    </form>
  )
}
