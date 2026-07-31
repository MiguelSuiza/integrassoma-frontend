import { apiClient } from '@/lib/api';
import { ApiResponse, PaginatedList, PaginationParams } from '@/types/api';
import { InspeccionCreateDto, InspeccionListDto, InspeccionResponseDto, InspeccionUpdateDto } from '@/types/operaciones/checklists';

export const inspeccionService = {
  list: async (params: PaginationParams = { pageNumber: 1, pageSize: 10 }) => {
    const queryParams = new URLSearchParams({
      pageNumber: (params.pageNumber || 1).toString(),
      pageSize: (params.pageSize || 10).toString()
    });
    if (params.searchTerm) {
      queryParams.append('searchTerm', params.searchTerm);
    }
    return await apiClient.get<any, ApiResponse<InspeccionListDto[]>>(`/Inspecciones?${queryParams.toString()}`);
  },
  getById: async (id: number) => {
    return await apiClient.get<any, ApiResponse<InspeccionResponseDto>>(`/Inspecciones/${id}`);
  },
  create: async (data: InspeccionCreateDto) => {
    return await apiClient.post<any, ApiResponse<number>>('/Inspecciones', data);
  },
  update: async (id: number, data: InspeccionUpdateDto) => {
    return await apiClient.put<any, ApiResponse<any>>(`/Inspecciones/${id}`, data);
  },
  delete: async (id: number) => {
    return await apiClient.delete<any, ApiResponse<any>>(`/Inspecciones/${id}`);
  },
  downloadPdf: async (id: number) => {
    return await apiClient.get<any, Blob>(`/Inspecciones/${id}/reporte-pdf`, {
      responseType: 'blob'
    });
  }
};
