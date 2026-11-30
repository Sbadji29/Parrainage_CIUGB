import apiClient from './api';

export interface PublicConfigResponse {
  success: boolean;
  programme: {
    nom: string;
    annee: string;
    description: string;
    contact_email: string;
    contact_telephone: string;
  };
  orientation: {
    date: string;
    heure: string;
    fuseau: string;
    countdown_actif: boolean;
    orientations_publiees: boolean;
  };
  stats: {
    totalFilleuls: number;
    totalParrains: number;
    totalMass: number;
    totalMpi: number;
  };
}

export const configService = {
  async getPublicConfig(): Promise<PublicConfigResponse> {
    return await apiClient<PublicConfigResponse>('/config/public');
  },

  async updateOrientationConfig(payload: {
    orientation_date?: string;
    orientation_heure?: string;
    orientation_fuseau?: string;
    countdown_actif?: boolean;
    orientations_publiees?: boolean;
  }): Promise<{ success: boolean; message: string }> {
    return await apiClient('/admin/config/orientation', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  async updateProgrammeConfig(payload: {
    programme_nom?: string;
    programme_annee?: string;
    programme_description?: string;
    contact_email?: string;
    contact_telephone?: string;
  }): Promise<{ success: boolean; message: string }> {
    return await apiClient('/admin/config/programme', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
};
