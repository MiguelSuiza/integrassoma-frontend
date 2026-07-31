import { apiClient } from '@/lib/api';
import { ApiResponse, PaginatedList, PaginationParams } from '@/types/api';
import { AtsCreateRequest, AtsResponse } from '@/types/ats';

export const atsService = {
  list: async (params: PaginationParams = { pageNumber: 1, pageSize: 10 }) => {
    const queryParams = new URLSearchParams({
      pageNumber: (params.pageNumber || 1).toString(),
      pageSize: (params.pageSize || 10).toString()
    });
    if (params.searchTerm) {
      queryParams.append('searchTerm', params.searchTerm);
    }
    return await apiClient.get<any, ApiResponse<PaginatedList<AtsResponse>>>(`/Ats?${queryParams.toString()}`);
  },
  getById: async (id: number) => {
    return await apiClient.get<any, ApiResponse<AtsResponse>>(`/Ats/${id}`);
  },
  create: async (data: AtsCreateRequest) => {
    // El backend retorna un ApiResponse donde 'data' es un number (el ID creado)
    return await apiClient.post<any, ApiResponse<number>>('/Ats', data);
  },
  update: async (id: number, data: AtsCreateRequest) => {
    return await apiClient.put<any, ApiResponse<any>>(`/Ats/${id}`, data);
  },
  delete: async (id: number) => {
    return await apiClient.delete<any, ApiResponse<any>>(`/Ats/${id}`);
  },
  downloadPdf: async (id: number) => {
    return await apiClient.get<any, Blob>(`/Ats/${id}/pdf`, { responseType: 'blob' });
  }
};
