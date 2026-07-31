"use client";

import React, { useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash, Plus, Save, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';

// Helpers para el cálculo de Nivel de Riesgo
const calculateRiskLevel = (probabilidad: number, severidad: number): string => {
  const score = probabilidad * severidad;
  if (score === 0) return '';
  if (score <= 4) return 'Trivial';
  if (score <= 8) return 'Tolerable';
  if (score <= 15) return 'Moderado';
  if (score <= 20) return 'Importante';
  return 'Intolerable';
};

// Esquema Zod
const ipercDetalleSchema = z.object({
  id: z.number().optional(),
  actividadTarea: z.string().min(1, 'La actividad o tarea es obligatoria'),
  tipoActividad: z.string().min(1, 'El tipo de actividad es obligatorio'),
  peligro: z.string().min(1, 'El peligro es obligatorio'),
  tipoPeligro: z.string().min(1, 'El tipo de peligro es obligatorio'),
  eventoNoDeseado: z.string().min(1, 'El evento no deseado es obligatorio'),
  consecuencias: z.string().min(1, 'Las consecuencias son obligatorias'),
  medidasControlActuales: z.string().min(1, 'Las medidas de control son obligatorias'),
  
  probabilidadInicial: z.coerce.number().min(1).max(5),
  severidadInicial: z.coerce.number().min(1).max(5),
  nivelRiesgoInicial: z.string(),
  
  medidasControlImplementar: z.string().min(1, 'Medidas a implementar obligatorias'),
  probabilidadResidual: z.coerce.number().min(1).max(5),
  severidadResidual: z.coerce.number().min(1).max(5),
  nivelRiesgoResidual: z.string(),
});

const ipercSchema = z.object({
  obraId: z.coerce.number().min(1, 'Debe seleccionar una obra'),
  fechaElaboracion: z.string().min(1, 'La fecha de elaboración es obligatoria'), // YYYY-MM-DD
  elaboradoPor: z.string().min(1, 'Campo requerido'),
  revisadoPor: z.string().min(1, 'Campo requerido'),
  aprobadoPor: z.string().min(1, 'Campo requerido'),
  detalles: z.array(ipercDetalleSchema).min(1, 'Debe agregar al menos una fila a la matriz IPERC'),
});

type IpercFormValues = z.infer<typeof ipercSchema>;

interface IpercFormProps {
  initialData?: any; // IpercResponseDto
  obras: { id: number; nombre: string }[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function IpercForm({ initialData, obras, onSubmit, onCancel, isLoading }: IpercFormProps) {
  const form = useForm<IpercFormValues>({
    resolver: zodResolver(ipercSchema),
    defaultValues: initialData || {
      obraId: 0,
      fechaElaboracion: new Date().toISOString().split('T')[0],
      elaboradoPor: '',
      revisadoPor: '',
      aprobadoPor: '',
      detalles: [{
        actividadTarea: '', tipoActividad: '', peligro: '', tipoPeligro: '', eventoNoDeseado: '', consecuencias: '', medidasControlActuales: '',
        probabilidadInicial: 1, severidadInicial: 1, nivelRiesgoInicial: 'Trivial',
        medidasControlImplementar: '', probabilidadResidual: 1, severidadResidual: 1, nivelRiesgoResidual: 'Trivial'
      }]
    }
  });

  const { control, handleSubmit, watch, setValue, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'detalles'
  });

  const watchDetalles = watch('detalles');

  // Cálculo automático del riesgo cuando cambian las probabilidades o severidades
  useEffect(() => {
    watchDetalles.forEach((detalle, index) => {
      const { probabilidadInicial, severidadInicial, probabilidadResidual, severidadResidual } = detalle;
      
      const calcNivelInicial = calculateRiskLevel(probabilidadInicial, severidadInicial);
      if (detalle.nivelRiesgoInicial !== calcNivelInicial) {
        setValue(`detalles.${index}.nivelRiesgoInicial`, calcNivelInicial, { shouldValidate: true });
      }

      const calcNivelResidual = calculateRiskLevel(probabilidadResidual, severidadResidual);
      if (detalle.nivelRiesgoResidual !== calcNivelResidual) {
        setValue(`detalles.${index}.nivelRiesgoResidual`, calcNivelResidual, { shouldValidate: true });
      }
    });
  }, [watchDetalles, setValue]);

  const onFormSubmit = (values: IpercFormValues) => {
    // Las validaciones ya se cumplieron
    onSubmit(values);
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{initialData ? 'Editar Matriz IPERC' : 'Nueva Matriz IPERC'}</h2>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            <Save className="w-4 h-4 mr-2" /> Guardar
          </Button>
        </div>
      </div>

      {/* CABECERA */}
      <Card>
        <CardHeader>
          <CardTitle>Datos Generales</CardTitle>
          <CardDescription>Información principal del registro IPERC</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Obra / Proyecto</Label>
            <Select 
              value={watch('obraId').toString()} 
              onValueChange={(val) => setValue('obraId', Number(val), { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Seleccione una obra..." />
              </SelectTrigger>
              <SelectContent>
                {obras.map(obra => (
                  <SelectItem key={obra.id} value={obra.id.toString()}>{obra.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.obraId && <p className="text-red-500 text-xs">{errors.obraId.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Fecha de Elaboración</Label>
            <Input type="date" {...form.register('fechaElaboracion')} />
            {errors.fechaElaboracion && <p className="text-red-500 text-xs">{errors.fechaElaboracion.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Elaborado Por</Label>
            <Input {...form.register('elaboradoPor')} placeholder="Nombre completo" />
            {errors.elaboradoPor && <p className="text-red-500 text-xs">{errors.elaboradoPor.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Revisado Por</Label>
            <Input {...form.register('revisadoPor')} placeholder="Nombre completo" />
            {errors.revisadoPor && <p className="text-red-500 text-xs">{errors.revisadoPor.message}</p>}
          </div>

          <div className="space-y-2">
            <Label>Aprobado Por</Label>
            <Input {...form.register('aprobadoPor')} placeholder="Nombre completo" />
            {errors.aprobadoPor && <p className="text-red-500 text-xs">{errors.aprobadoPor.message}</p>}
          </div>
        </CardContent>
      </Card>

      {/* MATRIZ DINÁMICA */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Detalle de Matriz IPERC</CardTitle>
            <CardDescription>Evaluación de peligros y riesgos (Probabilidad x Severidad)</CardDescription>
          </div>
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => append({
              actividadTarea: '', tipoActividad: '', peligro: '', tipoPeligro: '', eventoNoDeseado: '', consecuencias: '', medidasControlActuales: '',
              probabilidadInicial: 1, severidadInicial: 1, nivelRiesgoInicial: 'Trivial',
              medidasControlImplementar: '', probabilidadResidual: 1, severidadResidual: 1, nivelRiesgoResidual: 'Trivial'
            })}
          >
            <Plus className="w-4 h-4 mr-2" /> Agregar Fila
          </Button>
        </CardHeader>
        <CardContent>
          {errors.detalles?.root && <p className="text-red-500 text-sm mb-2">{errors.detalles.root.message}</p>}
          <div className="overflow-x-auto border rounded-md">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-2 min-w-[200px]">Actividad / Tarea</th>
                  <th className="p-2 min-w-[150px]">Tipo Actividad</th>
                  <th className="p-2 min-w-[150px]">Peligro</th>
                  <th className="p-2 min-w-[150px]">Tipo Peligro</th>
                  <th className="p-2 min-w-[200px]">Evento No Deseado</th>
                  <th className="p-2 min-w-[200px]">Consecuencias</th>
                  <th className="p-2 min-w-[200px]">Controles Actuales</th>
                  <th className="p-2 bg-yellow-100/50 min-w-[100px] text-center" title="Probabilidad Inicial">P.I.</th>
                  <th className="p-2 bg-yellow-100/50 min-w-[100px] text-center" title="Severidad Inicial">S.I.</th>
                  <th className="p-2 bg-yellow-100/50 min-w-[120px] text-center" title="Nivel Riesgo Inicial">Nivel R.I.</th>
                  <th className="p-2 min-w-[250px]">Controles a Implementar</th>
                  <th className="p-2 bg-green-100/50 min-w-[100px] text-center" title="Probabilidad Residual">P.R.</th>
                  <th className="p-2 bg-green-100/50 min-w-[100px] text-center" title="Severidad Residual">S.R.</th>
                  <th className="p-2 bg-green-100/50 min-w-[120px] text-center" title="Nivel Riesgo Residual">Nivel R.R.</th>
                  <th className="p-2 min-w-[60px]"></th>
                </tr>
              </thead>
              <tbody>
                {fields.map((field, index) => (
                  <tr key={field.id} className="border-b">
                    <td className="p-2">
                      <Input {...form.register(`detalles.${index}.actividadTarea`)} />
                    </td>
                    <td className="p-2">
                      <Select 
                        value={watchDetalles[index]?.tipoActividad} 
                        onValueChange={(val) => setValue(`detalles.${index}.tipoActividad`, val, { shouldValidate: true })}
                      >
                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Rutinaria">Rutinaria</SelectItem>
                          <SelectItem value="No Rutinaria">No Rutinaria</SelectItem>
                          <SelectItem value="Emergencia">Emergencia</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-2">
                      <Input {...form.register(`detalles.${index}.peligro`)} />
                    </td>
                    <td className="p-2">
                      <Select 
                        value={watchDetalles[index]?.tipoPeligro} 
                        onValueChange={(val) => setValue(`detalles.${index}.tipoPeligro`, val, { shouldValidate: true })}
                      >
                        <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Físico">Físico</SelectItem>
                          <SelectItem value="Químico">Químico</SelectItem>
                          <SelectItem value="Biológico">Biológico</SelectItem>
                          <SelectItem value="Ergonómico">Ergonómico</SelectItem>
                          <SelectItem value="Psicosocial">Psicosocial</SelectItem>
                          <SelectItem value="Mecánico">Mecánico</SelectItem>
                          <SelectItem value="Ambiental">Ambiental</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="p-2">
                      <Input {...form.register(`detalles.${index}.eventoNoDeseado`)} />
                    </td>
                    <td className="p-2">
                      <Input {...form.register(`detalles.${index}.consecuencias`)} />
                    </td>
                    <td className="p-2">
                      <Input {...form.register(`detalles.${index}.medidasControlActuales`)} />
                    </td>
                    {/* EVALUACIÓN INICIAL */}
                    <td className="p-2 bg-yellow-50/30">
                      <Input type="number" min="1" max="5" {...form.register(`detalles.${index}.probabilidadInicial`)} />
                    </td>
                    <td className="p-2 bg-yellow-50/30">
                      <Input type="number" min="1" max="5" {...form.register(`detalles.${index}.severidadInicial`)} />
                    </td>
                    <td className="p-2 bg-yellow-50/30 text-center font-medium">
                      {watchDetalles[index]?.nivelRiesgoInicial}
                    </td>

                    <td className="p-2">
                      <Input {...form.register(`detalles.${index}.medidasControlImplementar`)} />
                    </td>

                    {/* EVALUACIÓN RESIDUAL */}
                    <td className="p-2 bg-green-50/30">
                      <Input type="number" min="1" max="5" {...form.register(`detalles.${index}.probabilidadResidual`)} />
                    </td>
                    <td className="p-2 bg-green-50/30">
                      <Input type="number" min="1" max="5" {...form.register(`detalles.${index}.severidadResidual`)} />
                    </td>
                    <td className="p-2 bg-green-50/30 text-center font-medium">
                      {watchDetalles[index]?.nivelRiesgoResidual}
                    </td>
                    <td className="p-2 text-center">
                      <Button type="button" variant="destructive" size="icon" onClick={() => remove(index)}>
                        <Trash className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {fields.length === 0 && (
                  <tr>
                    <td colSpan={15} className="text-center p-4 text-muted-foreground">
                      No hay filas en la matriz. Agregue una fila para comenzar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
