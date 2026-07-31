export interface PreguntaPlantilla {
  id: number;
  pregunta: string;
  tipo: 'booleano' | 'texto' | 'opciones';
  opciones?: string[]; // Solo si tipo === 'opciones'
  requerido: boolean;
}

export interface RespuestaInspeccion {
  preguntaId: number;
  pregunta: string;
  respuesta: string | boolean;
  observacion?: string;
  responsableEjecucion?: string;
  fechaEjecucion?: string;
}

// DTOs de Plantillas (/api/Plantillas)
export interface PlantillaResponseDto {
  id: number;
  nombre: string;
  descripcion?: string;
  estructuraJson: string; // JSON.stringify(PreguntaPlantilla[])
  estado: boolean;
  fechaCreacion?: string;
}

export interface PlantillaCreateDto {
  nombre: string;
  descripcion?: string;
  estructuraJson: string;
}

export interface PlantillaUpdateDto extends PlantillaCreateDto {
  id: number;
  estado: boolean;
}

// DTOs de Inspecciones (/api/Inspecciones)
export interface InspeccionListDto {
  id: number;
  plantillaId: number;
  plantillaNombre?: string;
  obraId: number;
  obraNombre?: string;
  trabajadorId: number;
  inspectorNombre?: string;
  fechaInspeccion: string; // "YYYY-MM-DD"
  resultado: 'Aprobado' | 'Rechazado' | 'Con Observaciones';
  estado: string;
}

export interface InspeccionResponseDto extends InspeccionListDto {
  respuestasJson: string; // JSON.stringify(RespuestaInspeccion[])
  observacionesGenerales?: string;
}

export interface InspeccionCreateDto {
  plantillaId: number;
  obraId: number;
  trabajadorId: number;
  fechaInspeccion: string; // "YYYY-MM-DD"
  respuestasJson: string;
  resultado: string;
  observacionesGenerales?: string;
}

export interface InspeccionUpdateDto extends InspeccionCreateDto {
  id: number;
}
