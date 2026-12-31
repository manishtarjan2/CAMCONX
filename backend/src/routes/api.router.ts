import { Router, Request, Response } from 'express';
import { TenantRequest } from '../middlewares/tenant.middleware.js';

export const apiRouter = Router();

// 1. Health check & System Diagnostic
apiRouter.get('/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'CAMCONX Multi-Tenant API Engine',
    version: '1.0.0',
    uptime: process.uptime(),
  });
});

// 2. Institutions & Multi-Tenant Registry
apiRouter.get('/institutions', (req: TenantRequest, res: Response) => {
  res.setHeader('Cache-Control', 'private, max-age=30, stale-while-revalidate=60');
  res.json({
    success: true,
    activeTenant: req.tenantId,
    institutions: [
      {
        id: 'CAM-INS-000001',
        legalName: 'Greenwood International High School',
        type: 'SCHOOL',
        status: 'ACTIVE',
        subdomain: 'greenwood.camconx.com',
        studentCount: 1420,
        facultyCount: 88,
      },
      {
        id: 'CAM-INS-000002',
        legalName: 'Apex Institute of Engineering & Technology',
        type: 'COLLEGE',
        status: 'ACTIVE',
        subdomain: 'apex-tech.camconx.com',
        studentCount: 3840,
        facultyCount: 194,
      },
    ],
  });
});

// 3. Students / Academic Passport endpoint
apiRouter.get('/students', (req: TenantRequest, res: Response) => {
  res.json({
    success: true,
    tenantId: req.tenantId,
    data: [
      {
        id: 'CAM-STU-000001',
        fullName: 'Aarav Sharma',
        enrollmentNumber: 'ENR-2024-8841',
        gradeOrYear: 'Grade 11 - Science',
        attendancePercentage: 96.4,
        feesPending: 0,
      },
      {
        id: 'CAM-STU-000002',
        fullName: 'Rhea Sen',
        enrollmentNumber: 'ENR-2024-8842',
        gradeOrYear: 'Grade 12 - Commerce',
        attendancePercentage: 92.1,
        feesPending: 15400,
      },
    ],
  });
});

// 4. Academic Batches & Programs
apiRouter.get('/academic/programs', (req: TenantRequest, res: Response) => {
  res.json({
    success: true,
    tenantId: req.tenantId,
    programs: [
      { code: 'SCI-CBSE-11', name: 'CBSE Senior Secondary (Physics/Chemistry/Maths)', durationYears: 2 },
      { code: 'BTECH-CSE', name: 'Bachelor of Technology in Computer Science', durationYears: 4 },
      { code: 'COM-CBSE-12', name: 'CBSE Senior Secondary (Commerce & Analytics)', durationYears: 2 },
    ],
  });
});

// 5. CMS / Website Engine API
apiRouter.get('/cms/pages', (req: TenantRequest, res: Response) => {
  res.json({
    success: true,
    tenantId: req.tenantId,
    pages: [
      { slug: 'home', title: 'Welcome to Campus Portal', published: true },
      { slug: 'admissions-2026', title: 'Admissions 2026-2027 Open', published: true },
      { slug: 'faculty-directory', title: 'Faculty & Researchers Directory', published: true },
    ],
  });
});
