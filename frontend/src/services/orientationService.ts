import apiClient from './api';

export interface OrientationConfig {
  orientation_date: string;
  orientation_heure: string;
  orientation_fuseau: string;
  countdown_actif: boolean;
  orientations_publiees: boolean;
  target_timestamp: string | null;
  server_timestamp: string;
  is_date_reached: boolean;
  is_accessible: boolean;
}

export interface OrientationResultData {
  prenom: string;
  nom: string;
  filiere: string;
  code_consultation: string;
  resultat?: string;
  statut?: string;
  date_publication?: string;
  groupe_code?: string;
  parrain?: {
    prenom: string;
    nom: string;
    telephone: string;
    email: string;
    formation: string;
    niveau_etude: string;
    ufr: string;
  } | null;
}

export interface OrientationConsultResponse {
  success: boolean;
  status_code: 'PUBLISHED' | 'PENDING' | 'NOT_FOUND' | 'NOT_PUBLISHED' | 'INVALID_CODE';
  message: string;
  data?: OrientationResultData;
}

export interface AdminOrientationItem {
  filleul_id: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  filiere: 'MASS' | 'MPI';
  code_consultation: string;
  orientation_id?: string;
  resultat?: string;
  statut?: string;
  updated_at?: string;
  groupe_code?: string;
  parrain_id?: string;
  parrain_prenom?: string;
  parrain_nom?: string;
}

export const orientationService = {
  async getConfig(): Promise<{ success: boolean; config: OrientationConfig }> {
    return await apiClient('/orientations/config');
  },

  async consultByCode(code: string): Promise<OrientationConsultResponse> {
    return await apiClient(`/orientations/consulter/${encodeURIComponent(code)}`);
  },

  async getAdminList(params?: {
    search?: string;
    filiere?: string;
    statut?: string;
  }): Promise<{ success: boolean; orientations: AdminOrientationItem[] }> {
    return await apiClient('/admin/orientations', { params });
  },

  async saveResult(payload: {
    filleul_id: string;
    resultat: string;
    statut?: string;
  }): Promise<{ success: boolean; message: string; orientation: any }> {
    return await apiClient('/admin/orientations', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getAssignmentOverview(): Promise<AssignmentOverview> {
    return await apiClient<AssignmentOverview>('/admin/affectations');
  },

  async updateAssignmentCapacity(filleuls_par_parrain: number): Promise<{ success: boolean; message: string }> {
    return await apiClient('/admin/affectations/capacite', {
      method: 'PUT',
      body: JSON.stringify({ filleuls_par_parrain }),
    });
  },

  async generateAssignments(remplacer = false): Promise<{
    success: boolean;
    message: string;
    stats: { total_filleuls: number; total_parrains: number; total_groupes: number; capacite_par_parrain: number };
    groupes: AssignmentGroup[];
  }> {
    return await apiClient('/admin/affectations/generer', {
      method: 'POST',
      body: JSON.stringify({ remplacer }),
    });
  },

  async togglePublication(publie: boolean): Promise<{
    success: boolean;
    message: string;
    orientations_publiees: boolean;
  }> {
    return await apiClient('/admin/orientations/publication', {
      method: 'PUT',
      body: JSON.stringify({ publie }),
    });
  },
};


export interface AssignmentGroup {
  groupe_code: string;
  parrain_id: string;
  parrain_prenom: string;
  parrain_nom: string;
  parrain_email: string;
  parrain_telephone: string;
  formation: string;
  niveau_etude: string;
  ufr: string;
  total_filleuls: number;
  filleuls: Array<{
    id: string;
    prenom: string;
    nom: string;
    filiere: 'MASS' | 'MPI';
    code_consultation: string;
  }>;
}

export interface AssignmentOverview {
  success: boolean;
  config: { filleuls_par_parrain: number | null };
  stats: {
    total_filleuls: number;
    total_parrains: number;
    total_affectes: number;
    non_affectes: number;
    capacite_totale: number;
  };
  groupes: AssignmentGroup[];
}

