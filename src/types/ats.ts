export interface AtsAnalisisRequest {
  pasoSecuencia: number;
  descripcionPaso: string;
  peligros: string;
  riesgos: string;
  medidasControl: string;
}

export interface AtsParticipanteRequest {
  trabajadorId: number;
  ocurrencias: string;
}

export interface AtsCreateRequest {
  id?: number;
  estado?: string;
  obraId: number;
  fecha: string; // ISO 8601
  horaInicio: string; // Formato hh:mm:ss
  turno: string;
  ubicacion: string;
  trabajoARealizar: string;
  jefeGrupoId: number;
  supervisorSsoId: number;
  analisis: AtsAnalisisRequest[];
  participantes: AtsParticipanteRequest[];
}

export interface AtsAnalisisResponse extends AtsAnalisisRequest {
  id: number;
  atsId: number;
}

export interface AtsParticipanteResponse extends AtsParticipanteRequest {
  id: number;
  atsId: number;
}

export interface AtsResponse extends AtsCreateRequest {
  id: number;
  analisis: AtsAnalisisResponse[];
  participantes: AtsParticipanteResponse[];
}
