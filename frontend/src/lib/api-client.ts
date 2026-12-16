/**
 * CAMCONX Frontend API Client
 * Configured to connect seamlessly to the standalone Express.js backend.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export interface ApiFetchOptions extends RequestInit {
  tenantId?: string;
  institutionId?: string;
}

export async function apiFetch<T>(endpoint: string, options: ApiFetchOptions = {}): Promise<T> {
  const { tenantId = 'default-system-tenant', institutionId = 'CAM-INS-000001', headers = {}, ...rest } = options;

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Tenant-ID': tenantId,
    'X-Institution-ID': institutionId,
  };

  const response = await fetch(url, {
    ...rest,
    headers: {
      ...defaultHeaders,
      ...(headers as Record<string, string>),
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

export const CamconxApi = {
  checkHealth: () => apiFetch<{ status: string; uptime: number }>('/health'),
  getInstitutions: (tenantId?: string) => apiFetch<{ institutions: any[] }>('/institutions', { tenantId }),
  getStudents: (tenantId?: string) => apiFetch<{ data: any[] }>('/students', { tenantId }),
  getAcademicPrograms: (tenantId?: string) => apiFetch<{ programs: any[] }>('/academic/programs', { tenantId }),
  getCmsPages: (tenantId?: string) => apiFetch<{ pages: any[] }>('/cms/pages', { tenantId }),
};
