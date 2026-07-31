export interface Obra {
  id: number;
  empresaPrincipalId: number;
  nombre: string;
  ubicacion: string;
  tipoObra: string;
  fechaInicio: string; 
  fechaFin?: string | null;
}
