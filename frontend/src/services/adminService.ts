import apiClient from './api';

export interface AdminStatsResponse {
  success: boolean;
  stats: {
    totalFilleuls: number;
    totalParrains: number;
    totalMass: number;
    totalMpi: number;
    totalOrientationsResults: number;
    orientationsPublieesCount: number;
    recentFilleuls: Array<{
      id: string;
      prenom: string;
      nom: string;
      email: string;
      telephone: string;
      filiere: string;
      code_consultation: string;
      created_at: string;
    }>;
    recentParrains: Array<{
      id: string;
      prenom: string;
      nom: string;
      email: string;
      telephone: string;
      formation: string;
      niveau_etude: string;
      created_at: string;
    }>;
    parrainsParNiveau: Array<{
      niveau: string;
      count: number;
    }>;
    evolution: Array<{
      date: string;
      filleuls: number;
      parrains: number;
    }>;
    filiereDistribution: Array<{
      name: string;
      value: number;
      color: string;
    }>;
    config: {
      orientation_date: string;
      orientation_heure: string;
      countdown_actif: boolean;
      orientations_publiees: boolean;
    };
  };
}

export const adminService = {
  async getStats(): Promise<AdminStatsResponse> {
    return await apiClient<AdminStatsResponse>('/admin/stats');
  },
};
