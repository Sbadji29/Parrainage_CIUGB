/**
 * Client HTTP centralisé pour l'API Express.
 * En développement, Vite proxy /api vers localhost:5000.
 * En production, définir VITE_API_URL avec l'URL publique du backend.
 */
const configuredBaseUrl = (import.meta.env.VITE_API_URL || '/api').trim();
const BASE_URL = configuredBaseUrl.replace(/\/$/, '');

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiClient<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, ...requestOptions } = options;
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = `${BASE_URL}${normalizedEndpoint}`;

  if (params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, String(value));
      }
    });
    const queryString = query.toString();
    if (queryString) url += `${url.includes('?') ? '&' : '?'}${queryString}`;
  }

  const token = localStorage.getItem('ugb_admin_token');
  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has('Accept')) requestHeaders.set('Accept', 'application/json');
  if (requestOptions.body && !(requestOptions.body instanceof FormData) && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (token) requestHeaders.set('Authorization', `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(url, { ...requestOptions, headers: requestHeaders });
  } catch {
    throw new ApiError(
      'Impossible de joindre le serveur. Vérifiez que le backend Express est démarré et que VITE_API_URL est correct.',
      0
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = response.status === 204 ? null : isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const payload = data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined;
    const message =
      (typeof payload?.message === 'string' && payload.message) ||
      (typeof payload?.error === 'string' && payload.error) ||
      `Erreur API (${response.status}) : ${response.statusText}`;
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export default apiClient;
