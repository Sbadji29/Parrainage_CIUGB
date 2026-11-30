import apiClient from './api';

export interface AdminUser {
  id: string;
  nom: string;
  email: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  admin: AdminUser;
}

export const authService = {
  async login(credentials: { email: string; password: string }): Promise<LoginResponse> {
    const data = await apiClient<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    if (data.token) {
      localStorage.setItem('ugb_admin_token', data.token);
      localStorage.setItem('ugb_admin_user', JSON.stringify(data.admin));
    }
    return data;
  },

  logout(): void {
    localStorage.removeItem('ugb_admin_token');
    localStorage.removeItem('ugb_admin_user');
  },

  getCurrentAdmin(): AdminUser | null {
    const raw = localStorage.getItem('ugb_admin_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  getToken(): string | null {
    return localStorage.getItem('ugb_admin_token');
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('ugb_admin_token');
  },

  async fetchMe(): Promise<{ success: boolean; admin: AdminUser }> {
    return await apiClient('/auth/me');
  },
};
