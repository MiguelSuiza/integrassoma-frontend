import * as z from 'zod';
import { format } from 'date-fns';
import { AtsCreateRequest } from '@/types/ats';

export const atsSchema = z.object({
  id: z.number().optional(),
  estado: z.string().optional(),
  obraId: z.number().min(1, 'Debe seleccionar una obra'),
  // Recibimos un objeto Date del calendario, pero lo transformaremos a string
  fecha: z.date({ message: 'La fecha es obligatoria' }), 
  // La hora vendrá de un input type="time" (ej: "08:30"), le agregaremos los segundos
  horaInicio: z.string().min(1, 'La hora es obligatoria'),
  turno: z.string().min(1, 'Especifique el turno'),
  ubicacion: z.string().min(1, 'Especifique la ubicación'),
  trabajoARealizar: z.string().min(1, 'Detalle el trabajo a realizar'),
  jefeGrupoId: z.number().min(1, 'Seleccione al jefe de grupo'),
  supervisorSsoId: z.number().min(1, 'Seleccione al supervisor SSO'),
  
  analisis: z.array(
    z.object({
      pasoSecuencia: z.number(),
      descripcionPaso: z.string().min(1, 'Requerido'),
      peligros: z.string().min(1, 'Requerido'),
      riesgos: z.string().min(1, 'Requerido'),
      medidasControl: z.string().min(1, 'Requerido'),
    })
  ).min(1, 'Debe agregar al menos un paso de análisis'),

  participantes: z.array(
    z.object({
      trabajadorId: z.number().min(1, 'Requerido'),
      ocurrencias: z.string().optional(),
    })
  ).min(1, 'Debe agregar al menos un participante')
});

export type AtsFormValues = z.infer<typeof atsSchema>;

// Función Helper para adaptar el formulario al contrato del Backend
export const mapAtsFormToRequest = (formValues: AtsFormValues): AtsCreateRequest => {
  return {
    ...formValues,
    // Aseguramos formato ISO 8601 "YYYY-MM-DDTHH:mm:ssZ"
    fecha: formValues.fecha.toISOString(),
    // Aseguramos formato TimeSpan "hh:mm:ss" (Agregando segundos al input type="time")
    horaInicio: formValues.horaInicio.length === 5 ? `${formValues.horaInicio}:00` : formValues.horaInicio,
    estado: formValues.estado || 'Activo',
    analisis: formValues.analisis.map((item, index) => ({
      ...item,
      pasoSecuencia: index + 1 // Autogeneramos la secuencia según la posición
    })),
    participantes: formValues.participantes.map((p) => ({
      ...p,
      ocurrencias: p.ocurrencias || ''
    }))
  };
};

export const mapAtsResponseToForm = (response: any): AtsFormValues => {
  return {
    id: response.id,
    estado: response.estado,
    obraId: response.obraId,
    fecha: new Date(response.fecha),
    horaInicio: response.horaInicio ? response.horaInicio.substring(0, 5) : '', // "08:30:00" -> "08:30"
    turno: response.turno,
    ubicacion: response.ubicacion,
    trabajoARealizar: response.trabajoARealizar,
    jefeGrupoId: response.jefeGrupoId,
    supervisorSsoId: response.supervisorSsoId,
    analisis: response.analisis || [],
    participantes: response.participantes?.map((p: any) => ({
      trabajadorId: p.trabajadorId,
      ocurrencias: p.ocurrencias || ''
    })) || []
  };
};
