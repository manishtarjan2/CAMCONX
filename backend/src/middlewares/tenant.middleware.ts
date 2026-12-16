import { Request, Response, NextFunction } from 'express';

export interface TenantRequest extends Request {
  tenantId?: string;
  institutionId?: string;
}

/**
 * Multi-Tenant Isolation Middleware:
 * Inspects incoming requests for:
 * 1. `x-tenant-id` HTTP header
 * 2. Hostname subdomain (e.g. `dpa.camconx.com` -> `dpa`)
 * 3. Query param `tenantId` (for development testing)
 */
export function tenantMiddleware(req: TenantRequest, res: Response, next: NextFunction): void {
  const headerTenant = req.headers['x-tenant-id'] as string;
  const headerInstitution = req.headers['x-institution-id'] as string;
  const queryTenant = req.query.tenantId as string;

  // Extract from host if subdomain is present (e.g., greenwood.camconx.com)
  const host = req.hostname || req.headers.host || '';
  const parts = host.split('.');
  let subdomainTenant: string | undefined;
  if (parts.length > 2 && parts[0] !== 'www' && parts[0] !== 'localhost') {
    subdomainTenant = parts[0];
  }

  req.tenantId = headerTenant || queryTenant || subdomainTenant || 'default-system-tenant';
  req.institutionId = headerInstitution || 'CAM-INS-000001';

  // Attach to response headers for tracking/debugging
  res.setHeader('X-Resolved-Tenant', req.tenantId);
  next();
}
