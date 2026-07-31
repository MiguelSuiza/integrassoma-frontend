import { apiClient } from '@/lib/api';
import { ApiResponse } from '@/types/api';
import { Obra } from '@/types/obra';

export const obraService = {
  getAll: async () => {
    return await apiClient.get<any, ApiResponse<Obra[]>>('/Obras');
  },
  create: async (data: Partial<Obra>) => {
    return await apiClient.post<any, ApiResponse<Obra>>('/Obras', data);
  },
  update: async (id: number, data: Partial<Obra>) => {
    return await apiClient.put<any, ApiResponse<Obra>>(`/Obras/${id}`, data);
  },
  delete: async (id: number) => {
    return await apiClient.delete<any, ApiResponse<any>>(`/Obras/${id}`);
  }
};
