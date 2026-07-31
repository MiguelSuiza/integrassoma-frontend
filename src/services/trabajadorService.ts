import { apiClient } from '@/lib/api';
import { ApiResponse } from '@/types/api';
import { Trabajador } from '@/types/trabajador';

export const trabajadorService = {
  getAll: async () => {
    return await apiClient.get<unknown, ApiResponse<Trabajador[]>>('/Trabajadores');
  }
};
