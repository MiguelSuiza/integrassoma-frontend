import { apiClient } from '@/lib/api';
import { ApiResponse } from '@/types/api';
import { Empresa } from '@/types/empresa';

export const empresaService = {
  getAll: async () => {
    return await apiClient.get<any, ApiResponse<Empresa[]>>('/Empresas');
  },
  create: async (data: Partial<Empresa>) => {
    return await apiClient.post<any, ApiResponse<Empresa>>('/Empresas', data);
  },
  update: async (id: number, data: Partial<Empresa>) => {
    return await apiClient.put<any, ApiResponse<Empresa>>(`/Empresas/${id}`, data);
  },
  delete: async (id: number) => {
    return await apiClient.delete<any, ApiResponse<any>>(`/Empresas/${id}`);
  }
};
