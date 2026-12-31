import { Request, Response, NextFunction } from 'express';

export interface TenantRequest extends Request {
  tenantId?: string;
  institutionId?: string;
}

function sanitizeTenantToken(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || fallback;
}

/**
 * Multi-Tenant Isolation Middleware:
 * Inspects and strictly sanitizes incoming tenant/institution identifiers from:
 * 1. `x-tenant-id` HTTP header
 * 2. Hostname subdomain (e.g. `dpa.camconx.com` -> `dpa`)
 * 3. Query param `tenantId` (for development testing)
 */
export function tenantMiddleware(req: TenantRequest, res: Response, next: NextFunction): void {
  const headerTenant = req.headers['x-tenant-id'];
  const headerInstitution = req.headers['x-institution-id'];
  const queryTenant = req.query.tenantId;

  // Extract from host if subdomain is present (e.g., greenwood.camconx.com)
  const host = req.hostname || req.headers.host || '';
  const parts = host.split('.');
  let subdomainTenant: string | undefined;
  if (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'localhost') {
    subdomainTenant = parts[0];
  }

  req.tenantId = sanitizeTenantToken(
    headerTenant || queryTenant || subdomainTenant,
    'default-system-tenant'
  );
  req.institutionId = sanitizeTenantToken(headerInstitution, 'CAM-INS-000001');

  // Attach sanitized identifier to response headers for tracking/debugging
  res.setHeader('X-Resolved-Tenant', req.tenantId);
  next();
}
