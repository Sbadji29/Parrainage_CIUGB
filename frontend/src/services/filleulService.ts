import apiClient from './api';

export interface FilleulPayload {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  sexe?: string;
  filiere: 'MASS' | 'MPI';
}

export interface FilleulItem {
  id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  filiere: 'MASS' | 'MPI';
  sexe?: string;
  code_consultation: string;
  created_at: string;
  orientation_resultat?: string;
  orientation_statut?: string;
}

export interface FilleulRegisterResponse {
  success: boolean;
  message: string;
  filleul: {
    id: string;
    prenom: string;
    nom: string;
    email: string;
    filiere: string;
    code_consultation: string;
    created_at: string;
  };
}

export interface FilleulsListResponse {
  success: boolean;
  filleuls: FilleulItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const filleulService = {
  async register(data: FilleulPayload): Promise<FilleulRegisterResponse> {
    return await apiClient<FilleulRegisterResponse>('/filleuls', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async getAdminList(params: {
    page?: number;
    limit?: number;
    search?: string;
    filiere?: string;
  }): Promise<FilleulsListResponse> {
    return await apiClient<FilleulsListResponse>('/admin/filleuls', {
      params,
    });
  },

  async getById(id: string): Promise<{ success: boolean; filleul: FilleulItem }> {
    return await apiClient(`/admin/filleuls/${id}`);
  },

  async delete(id: string): Promise<{ success: boolean; message: string }> {
    return await apiClient(`/admin/filleuls/${id}`, {
      method: 'DELETE',
    });
  },

  async exportCsv(): Promise<{ success: boolean; data: any[] }> {
    return await apiClient('/admin/filleuls/export/csv');
  },
};
