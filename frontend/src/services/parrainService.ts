import apiClient from './api';

export interface ParrainPayload {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  formation: string;
  niveau_etude: string;
  ufr: string;
}

export interface ParrainItem {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  formation: string;
  niveau_etude: string;
  ufr: string;
  created_at: string;
}

export interface ParrainRegisterResponse {
  success: boolean;
  message: string;
  parrain: ParrainItem;
}

export interface ParrainsListResponse {
  success: boolean;
  parrains: ParrainItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const parrainService = {
  async register(data: ParrainPayload): Promise<ParrainRegisterResponse> {
    return await apiClient<ParrainRegisterResponse>('/parrains', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getAdminList(params: {
    page?: number;
    limit?: number;
    search?: string;
    niveau_etude?: string;
    ufr?: string;
  }): Promise<ParrainsListResponse> {
    return await apiClient<ParrainsListResponse>('/admin/parrains', {
      params,
    });
  },

  async getById(id: string): Promise<{ success: boolean; parrain: ParrainItem }> {
    return await apiClient(`/admin/parrains/${id}`);
  },

  async delete(id: string): Promise<{ success: boolean; message: string }> {
    return await apiClient(`/admin/parrains/${id}`, {
      method: 'DELETE',
    });
  },

  async exportCsv(): Promise<{ success: boolean; data: any[] }> {
    return await apiClient('/admin/parrains/export/csv');
  },
};
