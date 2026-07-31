export interface IpercListDto {
  id: number;
  obraId: number;
  nombreObra?: string;
  fechaElaboracion: string;
  elaboradoPor: string;
  revisadoPor: string;
  aprobadoPor: string;
}

export interface IpercDetalleDto {
  id?: number;
  ipercId?: number;
  actividadTarea: string;
  tipoActividad: string; // Rutinaria, No Rutinaria, Emergencia
  peligro: string;
  tipoPeligro: string; // Físico, Químico, Biológico, Ergonómico, Psicosocial, etc.
  eventoNoDeseado: string;
  consecuencias: string;
  medidasControlActuales: string;
  
  // Evaluación Inicial
  probabilidadInicial: number;
  severidadInicial: number;
  nivelRiesgoInicial: string; // Trivial, Tolerable, Moderado, Importante, Intolerable
  
  // Evaluación Residual
  medidasControlImplementar: string;
  probabilidadResidual: number;
  severidadResidual: number;
  nivelRiesgoResidual: string;
}

export interface IpercResponseDto {
  id: number;
  obraId: number;
  fechaElaboracion: string;
  elaboradoPor: string;
  revisadoPor: string;
  aprobadoPor: string;
  detalles: IpercDetalleDto[];
}

export interface IpercCreateRequestDto {
  obraId: number;
  fechaElaboracion: string; // YYYY-MM-DD
  elaboradoPor: string;
  revisadoPor: string;
  aprobadoPor: string;
  detalles: IpercDetalleDto[];
}

export interface IpercUpdateRequestDto {
  id: number;
  obraId: number;
  fechaElaboracion: string; // YYYY-MM-DD
  elaboradoPor: string;
  revisadoPor: string;
  aprobadoPor: string;
  detalles: IpercDetalleDto[];
}
