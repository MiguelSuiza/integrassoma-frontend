import { apiClient } from '@/lib/api';
import { ApiResponse } from '@/types/api';
import { PlantillaCreateDto, PlantillaResponseDto, PlantillaUpdateDto } from '@/types/operaciones/checklists';

export const checklistService = {
  list: async (): Promise<PlantillaResponseDto[]> => {
    const response = await apiClient.get<any, ApiResponse<PlantillaResponseDto[]>>('/Plantillas');
    return response.data || [];
  },
  getById: async (id: number) => {
    return await apiClient.get<any, ApiResponse<PlantillaResponseDto>>(`/Plantillas/${id}`);
  },
  create: async (data: PlantillaCreateDto) => {
    return await apiClient.post<any, ApiResponse<number>>('/Plantillas', data);
  },
  update: async (id: number, data: PlantillaUpdateDto) => {
    return await apiClient.put<any, ApiResponse<any>>(`/Plantillas/${id}`, data);
  },
  delete: async (id: number) => {
    return await apiClient.delete<any, ApiResponse<any>>(`/Plantillas/${id}`);
  },
  descargarFormatoPdf: async (id: number): Promise<Blob> => {
    return await apiClient.get<any, Blob>(`/Plantillas/${id}/formato-pdf`, {
      responseType: 'blob'
    });
  }
};
