/**
 * CAMCONX Frontend API Client
 * Strict types, tenant header sanitization, and abort timeouts for low-latency failure handling.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
const DEFAULT_TIMEOUT_MS = 8000;

export interface ApiFetchOptions extends RequestInit {
  tenantId?: string;
  institutionId?: string;
  timeoutMs?: number;
}

export interface ApiInstitutionSummary {
  id: string;
  legalName: string;
  type: 'SCHOOL' | 'COLLEGE';
  status: string;
  subdomain: string;
  studentCount: number;
  facultyCount: number;
}

export interface ApiStudentSummary {
  id: string;
  fullName: string;
  enrollmentNumber: string;
  gradeOrYear: string;
  attendancePercentage: number;
  feesPending: number;
}

export interface ApiAcademicProgram {
  code: string;
  name: string;
  durationYears: number;
}

export interface ApiCmsPage {
  slug: string;
  title: string;
  published: boolean;
}

function sanitizeHeaderValue(value: string): string {
  return value.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default-system-tenant';
}

export async function apiFetch<T>(endpoint: string, options: ApiFetchOptions = {}): Promise<T> {
  const {
    tenantId = 'default-system-tenant',
    institutionId = 'CAM-INS-000001',
    timeoutMs = DEFAULT_TIMEOUT_MS,
    headers = {},
    signal,
    ...rest
  } = options;

  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);

  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Tenant-ID': sanitizeHeaderValue(tenantId),
    'X-Institution-ID': sanitizeHeaderValue(institutionId),
  };

  try {
    const response = await fetch(url, {
      ...rest,
      signal: signal || controller.signal,
      headers: {
        ...defaultHeaders,
        ...(headers as Record<string, string>),
      },
    });

    if (!response.ok) {
      const errorData = (await response.json().catch(() => ({}))) as { message?: string };
      throw new Error(errorData.message || `API Error: ${response.status} ${response.statusText}`);
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timerId);
  }
}

export const CamconxApi = {
  checkHealth: () => apiFetch<{ status: string; uptime: number }>('/health'),
  getInstitutions: (tenantId?: string) =>
    apiFetch<{ institutions: ApiInstitutionSummary[] }>('/institutions', { tenantId }),
  getStudents: (tenantId?: string) =>
    apiFetch<{ data: ApiStudentSummary[] }>('/students', { tenantId }),
  getAcademicPrograms: (tenantId?: string) =>
    apiFetch<{ programs: ApiAcademicProgram[] }>('/academic/programs', { tenantId }),
  getCmsPages: (tenantId?: string) =>
    apiFetch<{ pages: ApiCmsPage[] }>('/cms/pages', { tenantId }),
};
