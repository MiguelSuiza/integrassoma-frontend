import { apiClient } from '@/lib/api';
import { ApiResponse, PaginatedList, PaginationParams } from '@/types/api';
import { IpercCreateRequestDto, IpercResponseDto, IpercUpdateRequestDto } from '@/types/operaciones/iperc';
import { format } from 'date-fns';

export interface IpercPaginationParams extends PaginationParams {
  obraId?: number;
}

export const getIpercs = async (params: IpercPaginationParams): Promise<ApiResponse<PaginatedList<IpercResponseDto>>> => {
  return await apiClient.get('/Iperc', { params });
};

export const getIpercById = async (id: number): Promise<ApiResponse<IpercResponseDto>> => {
  return await apiClient.get(`/Iperc/${id}`);
};

export const createIperc = async (data: IpercCreateRequestDto): Promise<ApiResponse<number>> => {
  // Asegurarnos de que la fecha esté formateada como YYYY-MM-DD
  const payload = {
    ...data,
    fechaElaboracion: typeof data.fechaElaboracion === 'string' 
      ? data.fechaElaboracion.split('T')[0] 
      : format(new Date(data.fechaElaboracion), 'yyyy-MM-dd')
  };
  return await apiClient.post('/Iperc', payload);
};

export const updateIperc = async (id: number, data: IpercUpdateRequestDto): Promise<ApiResponse<boolean>> => {
  // Asegurarnos de que la fecha esté formateada como YYYY-MM-DD
  const payload = {
    ...data,
    id,
    fechaElaboracion: typeof data.fechaElaboracion === 'string' 
      ? data.fechaElaboracion.split('T')[0] 
      : format(new Date(data.fechaElaboracion), 'yyyy-MM-dd')
  };
  return await apiClient.put(`/Iperc/${id}`, payload);
};

export const deleteIperc = async (id: number): Promise<ApiResponse<boolean>> => {
  return await apiClient.delete(`/Iperc/${id}`);
};
