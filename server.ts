import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { and, asc, desc, eq, gte } from 'drizzle-orm';
import { db } from './src/db/index.ts';
import {
  adminUsers,
  clientsPartners,
  inquiries,
  projectImages,
  projects,
  services,
  siteSettings,
  teamMembers,
  uploadedAssets,
} from './src/db/schema.ts';
import {
  createInquiry,
  getAdminOverview,
  getProjectBySlug,
  getPublicSiteData,
} from './src/db/queries.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import {
  type AdminAuthRequest,
  checkRateLimit,
  clearSessionCookie,
  createSessionToken,
  hashPassword,
  requireAdminAuth,
  setSessionCookie,
  verifyPassword,
} from './src/lib/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(new Error('Unsupported file format. Allowed formats: JPEG, PNG, WebP, SVG.'));
      return;
    }
    cb(null, true);
  },
});

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function isRequestSecure(req: express.Request): boolean {
  return req.secure || req.headers['x-forwarded-proto'] === 'https';
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Robots & Dynamic XML Sitemap
  app.get('/robots.txt', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', async (req, res) => {
    try {
      await ensureDatabaseSeeded();
      const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(
        /\/$/,
        ''
      );
      const publishedProjects = await db
        .select({ slug: projects.slug, updatedAt: projects.updatedAt })
        .from(projects)
        .where(eq(projects.isPublished, true));

      const staticPaths = [
        '/',
        '/about',
        '/services',
        '/projects',
        '/procurement',
        '/contact',
        '/privacy-policy',
        '/terms-and-conditions',
      ];

      const urls = [
        ...staticPaths.map(
          (p) => `  <url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`
        ),
        ...publishedProjects.map(
          (p) =>
            `  <url><loc>${baseUrl}/projects/${encodeURIComponent(p.slug)}</loc><lastmod>${p.updatedAt.toISOString().split('T')[0]}</lastmod><changefreq>monthly</changefreq></url>`
        ),
      ];

      res.type('application/xml');
      res.send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
      );
    } catch (err) {
      console.error('Sitemap error:', err);
      res.status(500).send('Unable to generate sitemap');
    }
  });

  // Public asset delivery from PostgreSQL
  app.get('/api/assets/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid asset ID.' });
    }
    try {
      const [asset] = await db
        .select()
        .from(uploadedAssets)
        .where(eq(uploadedAssets.id, id))
        .limit(1);
      if (!asset) {
        return res.status(404).json({ error: 'Asset not found.' });
      }
      const buffer = Buffer.from(asset.dataBase64, 'base64');
      res.setHeader('Content-Type', asset.mimeType);
      res.setHeader('Content-Length', String(buffer.length));
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buffer);
    } catch (err) {
      console.error('Asset fetch error:', err);
      res.status(500).json({ error: 'Failed to retrieve asset.' });
    }
  });

  // Public website data
  app.get('/api/public/site-data', async (_req, res) => {
    try {
      const data = await getPublicSiteData();
      res.json(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to load website content.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/public/projects/:slug', async (req, res) => {
    try {
      const project = await getProjectBySlug(req.params.slug);
      if (!project) {
        return res.status(404).json({ error: 'Project not found.' });
      }
      res.json(project);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to load project details.';
      res.status(500).json({ error: message });
    }
  });

  // Public Inquiry submission with validation, spam honeypot, duplicate check, and rate limiting
  app.post('/api/public/inquiries', async (req, res) => {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`inquiry:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return res.status(429).json({
        error: `Too many inquiry submissions. Please wait ${rate.retryAfterSec} seconds and try again.`,
      });
    }

    const body = req.body || {};
    // Honeypot check (bots fill hidden website field)
    if (typeof body.companyWebsite === 'string' && body.companyWebsite.trim().length > 0) {
      return res.status(400).json({ error: 'Invalid submission detected.' });
    }

    const inquiryType = ['general', 'procurement', 'construction_design'].includes(body.inquiryType)
      ? body.inquiryType
      : 'general';

    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || fullName.length > 150) {
      return res.status(400).json({ error: 'Please provide your full name.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (phone.length < 6 || phone.length > 40) {
      return res.status(400).json({ error: 'Please provide a valid telephone number.' });
    }
    if (message.length < 10 || message.length > 5000) {
      return res.status(400).json({ error: 'Please include at least 10 characters in your message or requirements.' });
    }

    try {
      await ensureDatabaseSeeded();
      // Duplicate submission protection within 60 seconds
      const sixtySecondsAgo = new Date(Date.now() - 60 * 1000);
      const recentDuplicates = await db
        .select({ id: inquiries.id })
        .from(inquiries)
        .where(
          and(
            eq(inquiries.email, email),
            eq(inquiries.message, message),
            gte(inquiries.createdAt, sixtySecondsAgo)
          )
        )
        .limit(1);

      if (recentDuplicates.length > 0) {
        return res.status(409).json({
          error: 'This inquiry was already received moments ago. Our team will respond shortly.',
        });
      }

      const created = await createInquiry({
        inquiryType,
        fullName,
        email,
        phone,
        companyName: typeof body.companyName === 'string' ? body.companyName.trim().slice(0, 150) : null,
        serviceRequired:
          typeof body.serviceRequired === 'string' ? body.serviceRequired.trim().slice(0, 150) : null,
        projectLocation:
          typeof body.projectLocation === 'string' ? body.projectLocation.trim().slice(0, 200) : null,
        productMaterial:
          typeof body.productMaterial === 'string' ? body.productMaterial.trim().slice(0, 300) : null,
        quantity: typeof body.quantity === 'string' ? body.quantity.trim().slice(0, 120) : null,
        projectType: typeof body.projectType === 'string' ? body.projectType.trim().slice(0, 150) : null,
        estimatedBudget:
          typeof body.estimatedBudget === 'string' ? body.estimatedBudget.trim().slice(0, 120) : null,
        message,
        sourcePage: typeof body.sourcePage === 'string' ? body.sourcePage.trim().slice(0, 150) : null,
      });

      res.status(201).json({
        id: created.id,
        message: 'Your inquiry has been submitted successfully.',
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to submit inquiry.';
      res.status(500).json({ error: msg });
    }
  });

  // Admin Login (Password-based, verified server-side with scrypt + rate limiting)
  app.post('/api/admin/login', async (req, res) => {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`admin-login:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return res.status(429).json({
        error: `Too many sign-in attempts. Try again in ${rate.retryAfterSec} seconds.`,
      });
    }

    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Email address and password are required.' });
    }

    try {
      await ensureDatabaseSeeded();
      const [admin] = await db
        .select()
        .from(adminUsers)
        .where(eq(adminUsers.email, email))
        .limit(1);

      if (!admin) {
        return res.status(401).json({ error: 'Invalid administrator credentials.' });
      }

      if (!admin.passwordHash) {
        return res.status(403).json({
          error:
            'Password sign-in is not yet configured for this administrator account. Sign in with your authorized Google account and set an administrator password under Settings, or configure ADMIN_INITIAL_PASSWORD in environment variables.',
        });
      }

      if (!verifyPassword(password, admin.passwordHash)) {
        return res.status(401).json({ error: 'Invalid administrator credentials.' });
      }

      await db
        .update(adminUsers)
        .set({ lastLoginAt: new Date() })
        .where(eq(adminUsers.id, admin.id));

      const sessionToken = createSessionToken({
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      });

      setSessionCookie(res, sessionToken, isRequestSecure(req));

      res.json({
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
          role: admin.role,
        },
        sessionToken,
      });
    } catch (err) {
      console.error('Admin login error:', err);
      res.status(500).json({ error: 'Administrator sign-in failed.' });
    }
  });

  app.post('/api/admin/logout', (req, res) => {
    clearSessionCookie(res, isRequestSecure(req));
    res.json({ ok: true });
  });

  app.get('/api/admin/me', requireAdminAuth, async (req: AdminAuthRequest, res) => {
    try {
      const [row] = await db
        .select({ passwordHash: adminUsers.passwordHash })
        .from(adminUsers)
        .where(eq(adminUsers.id, req.admin!.id))
        .limit(1);
      res.json({
        admin: req.admin,
        hasPasswordConfigured: Boolean(row?.passwordHash),
      });
    } catch {
      res.json({
        admin: req.admin,
        hasPasswordConfigured: false,
      });
    }
  });

  app.post('/api/admin/change-password', requireAdminAuth, async (req: AdminAuthRequest, res) => {
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 10) {
      return res.status(400).json({ error: 'Password must be at least 10 characters long.' });
    }
    try {
      const passwordHash = hashPassword(newPassword);
      await db
        .update(adminUsers)
        .set({ passwordHash })
        .where(eq(adminUsers.id, req.admin!.id));
      res.json({ message: 'Administrator password updated successfully.' });
    } catch (err) {
      console.error('Password update error:', err);
      res.status(500).json({ error: 'Failed to update administrator password.' });
    }
  });

  // Admin Overview
  app.get('/api/admin/overview', requireAdminAuth, async (_req, res) => {
    try {
      const data = await getAdminOverview();
      res.json(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to load dashboard data.';
      res.status(500).json({ error: msg });
    }
  });

  // Admin File Upload -> PostgreSQL uploaded_assets
  app.post('/api/admin/upload', requireAdminAuth, (req, res) => {
    upload.single('file')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Invalid file upload.' });
      }
      if (!req.file) {
        return res.status(400).json({ error: 'Please select an image file to upload.' });
      }
      try {
        const [inserted] = await db
          .insert(uploadedAssets)
          .values({
            filename: req.file.originalname.slice(0, 200),
            mimeType: req.file.mimetype,
            sizeBytes: req.file.size,
            dataBase64: req.file.buffer.toString('base64'),
          })
          .returning({ id: uploadedAssets.id, filename: uploadedAssets.filename, mimeType: uploadedAssets.mimeType, sizeBytes: uploadedAssets.sizeBytes });

        res.status(201).json({
          id: inserted.id,
          url: `/api/assets/${inserted.id}`,
          filename: inserted.filename,
          mimeType: inserted.mimeType,
          sizeBytes: inserted.sizeBytes,
        });
      } catch (dbErr) {
        console.error('Upload storage error:', dbErr);
        res.status(500).json({ error: 'Failed to store uploaded image.' });
      }
    });
  });

  // Admin Projects CRUD
  app.post('/api/admin/projects', requireAdminAuth, async (req, res) => {
    const body = req.body || {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const category = typeof body.category === 'string' ? body.category.trim() : 'Architectural Design';
    const summary = typeof body.summary === 'string' ? body.summary.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';

    if (!title || !summary || !description) {
      return res.status(400).json({ error: 'Title, summary, and description are required.' });
    }

    const baseSlug = slugify(body.slug || title) || `project-${Date.now()}`;
    try {
      const [created] = await db
        .insert(projects)
        .values({
          slug: baseSlug,
          title,
          category,
          summary,
          description,
          location: typeof body.location === 'string' && body.location.trim() ? body.location.trim() : null,
          status: typeof body.status === 'string' && body.status.trim() ? body.status.trim() : 'Portfolio Showcase',
          featuredImageUrl: typeof body.featuredImageUrl === 'string' && body.featuredImageUrl.trim() ? body.featuredImageUrl.trim() : null,
          isFeatured: Boolean(body.isFeatured),
          isPublished: body.isPublished !== false,
          sortOrder: Number(body.sortOrder) || 0,
        })
        .returning();
      res.status(201).json(created);
    } catch (err) {
      console.error('Create project error:', err);
      res.status(400).json({ error: 'Failed to create project. Ensure the project slug is unique.' });
    }
  });

  app.patch('/api/admin/projects/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }
    const body = req.body || {};
    try {
      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof body.title === 'string') updates.title = body.title.trim();
      if (typeof body.slug === 'string' && body.slug.trim()) updates.slug = slugify(body.slug);
      if (typeof body.category === 'string') updates.category = body.category.trim();
      if (typeof body.summary === 'string') updates.summary = body.summary.trim();
      if (typeof body.description === 'string') updates.description = body.description.trim();
      if (body.location !== undefined) updates.location = body.location ? String(body.location).trim() : null;
      if (typeof body.status === 'string') updates.status = body.status.trim();
      if (body.featuredImageUrl !== undefined) {
        updates.featuredImageUrl = body.featuredImageUrl ? String(body.featuredImageUrl).trim() : null;
      }
      if (typeof body.isFeatured === 'boolean') updates.isFeatured = body.isFeatured;
      if (typeof body.isPublished === 'boolean') updates.isPublished = body.isPublished;
      if (typeof body.sortOrder === 'number') updates.sortOrder = body.sortOrder;

      const [updated] = await db
        .update(projects)
        .set(updates)
        .where(eq(projects.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Project not found.' });
      res.json(updated);
    } catch (err) {
      console.error('Update project error:', err);
      res.status(500).json({ error: 'Failed to update project.' });
    }
  });

  app.delete('/api/admin/projects/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }
    try {
      await db.delete(projects).where(eq(projects.id, id));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete project error:', err);
      res.status(500).json({ error: 'Failed to delete project.' });
    }
  });

  // Project Gallery Images
  app.post('/api/admin/projects/:id/images', requireAdminAuth, async (req, res) => {
    const projectId = Number(req.params.id);
    const body = req.body || {};
    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';
    const altText = typeof body.altText === 'string' && body.altText.trim() ? body.altText.trim() : 'Project photograph';
    if (!imageUrl) {
      return res.status(400).json({ error: 'Image URL is required.' });
    }

    try {
      const existingImages = await db
        .select()
        .from(projectImages)
        .where(eq(projectImages.projectId, projectId))
        .orderBy(asc(projectImages.sortOrder));

      const isFeatured = Boolean(body.isFeatured) || existingImages.length === 0;
      const [created] = await db
        .insert(projectImages)
        .values({
          projectId,
          imageUrl,
          caption: typeof body.caption === 'string' && body.caption.trim() ? body.caption.trim() : null,
          altText,
          isFeatured,
          sortOrder: existingImages.length + 1,
        })
        .returning();

      if (isFeatured) {
        await db
          .update(projects)
          .set({ featuredImageUrl: imageUrl, updatedAt: new Date() })
          .where(eq(projects.id, projectId));
      }

      res.status(201).json(created);
    } catch (err) {
      console.error('Add project image error:', err);
      res.status(500).json({ error: 'Failed to attach image to project.' });
    }
  });

  app.patch('/api/admin/projects/:id/images/reorder', requireAdminAuth, async (req, res) => {
    const projectId = Number(req.params.id);
    const orderedIds: number[] = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds : [];
    const featuredImageId: number | undefined =
      typeof req.body?.featuredImageId === 'number' ? req.body.featuredImageId : undefined;

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return res.status(400).json({ error: 'Invalid project ID.' });
    }

    try {
      for (let i = 0; i < orderedIds.length; i++) {
        await db
          .update(projectImages)
          .set({ sortOrder: i + 1 })
          .where(and(eq(projectImages.id, orderedIds[i]), eq(projectImages.projectId, projectId)));
      }

      if (featuredImageId) {
        const imgs = await db
          .select()
          .from(projectImages)
          .where(eq(projectImages.projectId, projectId));
        for (const img of imgs) {
          const isFeat = img.id === featuredImageId;
          await db
            .update(projectImages)
            .set({ isFeatured: isFeat })
            .where(eq(projectImages.id, img.id));
          if (isFeat) {
            await db
              .update(projects)
              .set({ featuredImageUrl: img.imageUrl, updatedAt: new Date() })
              .where(eq(projects.id, projectId));
          }
        }
      }

      const updatedImages = await db
        .select()
        .from(projectImages)
        .where(eq(projectImages.projectId, projectId))
        .orderBy(asc(projectImages.sortOrder), asc(projectImages.id));
      res.json(updatedImages);
    } catch (err) {
      console.error('Reorder project images error:', err);
      res.status(500).json({ error: 'Failed to reorder project images.' });
    }
  });

  app.delete('/api/admin/projects/:id/images/:imageId', requireAdminAuth, async (req, res) => {
    const projectId = Number(req.params.id);
    const imageId = Number(req.params.imageId);
    if (!Number.isInteger(projectId) || !Number.isInteger(imageId)) {
      return res.status(400).json({ error: 'Invalid IDs.' });
    }
    try {
      const [removed] = await db
        .delete(projectImages)
        .where(and(eq(projectImages.id, imageId), eq(projectImages.projectId, projectId)))
        .returning();

      if (removed?.isFeatured) {
        const remaining = await db
          .select()
          .from(projectImages)
          .where(eq(projectImages.projectId, projectId))
          .orderBy(asc(projectImages.sortOrder));
        const nextUrl = remaining[0]?.imageUrl || null;
        await db
          .update(projects)
          .set({ featuredImageUrl: nextUrl, updatedAt: new Date() })
          .where(eq(projects.id, projectId));
        if (remaining[0]) {
          await db
            .update(projectImages)
            .set({ isFeatured: true })
            .where(eq(projectImages.id, remaining[0].id));
        }
      }
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete project image error:', err);
      res.status(500).json({ error: 'Failed to delete project image.' });
    }
  });

  // Admin Services CRUD
  app.post('/api/admin/services', requireAdminAuth, async (req, res) => {
    const body = req.body || {};
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const shortDescription = typeof body.shortDescription === 'string' ? body.shortDescription.trim() : '';
    const fullDescription = typeof body.fullDescription === 'string' ? body.fullDescription.trim() : '';
    if (!title || !shortDescription || !fullDescription) {
      return res.status(400).json({ error: 'Service title and descriptions are required.' });
    }
    try {
      const [created] = await db
        .insert(services)
        .values({
          slug: slugify(body.slug || title) || `service-${Date.now()}`,
          title,
          shortDescription,
          fullDescription,
          capabilities: Array.isArray(body.capabilities) ? body.capabilities : [],
          benefits: Array.isArray(body.benefits) ? body.benefits : [],
          imageUrl: typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : null,
          isVisible: body.isVisible !== false,
          sortOrder: Number(body.sortOrder) || 0,
        })
        .returning();
      res.status(201).json(created);
    } catch (err) {
      console.error('Create service error:', err);
      res.status(400).json({ error: 'Failed to create service.' });
    }
  });

  app.patch('/api/admin/services/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid service ID.' });
    const body = req.body || {};
    try {
      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof body.title === 'string') updates.title = body.title.trim();
      if (typeof body.shortDescription === 'string') updates.shortDescription = body.shortDescription.trim();
      if (typeof body.fullDescription === 'string') updates.fullDescription = body.fullDescription.trim();
      if (Array.isArray(body.capabilities)) updates.capabilities = body.capabilities;
      if (Array.isArray(body.benefits)) updates.benefits = body.benefits;
      if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
      if (typeof body.isVisible === 'boolean') updates.isVisible = body.isVisible;
      if (typeof body.sortOrder === 'number') updates.sortOrder = body.sortOrder;

      const [updated] = await db.update(services).set(updates).where(eq(services.id, id)).returning();
      if (!updated) return res.status(404).json({ error: 'Service not found.' });
      res.json(updated);
    } catch (err) {
      console.error('Update service error:', err);
      res.status(500).json({ error: 'Failed to update service.' });
    }
  });

  app.delete('/api/admin/services/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid service ID.' });
    try {
      await db.delete(services).where(eq(services.id, id));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete service error:', err);
      res.status(500).json({ error: 'Failed to delete service.' });
    }
  });

  // Admin Team Members CRUD
  app.post('/api/admin/team', requireAdminAuth, async (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const position = typeof body.position === 'string' ? body.position.trim() : '';
    if (!name || !position) {
      return res.status(400).json({ error: 'Name and position are required.' });
    }
    try {
      const [created] = await db
        .insert(teamMembers)
        .values({
          name,
          position,
          department: typeof body.department === 'string' && body.department.trim() ? body.department.trim() : null,
          bio: typeof body.bio === 'string' && body.bio.trim() ? body.bio.trim() : null,
          imageUrl: typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : null,
          isLeadership: body.isLeadership !== false,
          isVisible: body.isVisible !== false,
          sortOrder: Number(body.sortOrder) || 0,
        })
        .returning();
      res.status(201).json(created);
    } catch (err) {
      console.error('Create team member error:', err);
      res.status(500).json({ error: 'Failed to add team member.' });
    }
  });

  app.patch('/api/admin/team/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid member ID.' });
    const body = req.body || {};
    try {
      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof body.name === 'string') updates.name = body.name.trim();
      if (typeof body.position === 'string') updates.position = body.position.trim();
      if (body.department !== undefined) updates.department = body.department ? String(body.department).trim() : null;
      if (body.bio !== undefined) updates.bio = body.bio ? String(body.bio).trim() : null;
      if (body.imageUrl !== undefined) updates.imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
      if (typeof body.isLeadership === 'boolean') updates.isLeadership = body.isLeadership;
      if (typeof body.isVisible === 'boolean') updates.isVisible = body.isVisible;
      if (typeof body.sortOrder === 'number') updates.sortOrder = body.sortOrder;

      const [updated] = await db.update(teamMembers).set(updates).where(eq(teamMembers.id, id)).returning();
      if (!updated) return res.status(404).json({ error: 'Team member not found.' });
      res.json(updated);
    } catch (err) {
      console.error('Update team member error:', err);
      res.status(500).json({ error: 'Failed to update team member.' });
    }
  });

  app.delete('/api/admin/team/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid member ID.' });
    try {
      await db.delete(teamMembers).where(eq(teamMembers.id, id));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete team member error:', err);
      res.status(500).json({ error: 'Failed to remove team member.' });
    }
  });

  // Admin Clients & Partners CRUD
  app.post('/api/admin/clients', requireAdminAuth, async (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) return res.status(400).json({ error: 'Partner or client name is required.' });
    try {
      const [created] = await db
        .insert(clientsPartners)
        .values({
          name,
          relationshipType:
            typeof body.relationshipType === 'string' && body.relationshipType.trim()
              ? body.relationshipType.trim()
              : 'Client & Partner',
          logoUrl: typeof body.logoUrl === 'string' && body.logoUrl.trim() ? body.logoUrl.trim() : null,
          websiteUrl: typeof body.websiteUrl === 'string' && body.websiteUrl.trim() ? body.websiteUrl.trim() : null,
          isVisible: body.isVisible !== false,
          sortOrder: Number(body.sortOrder) || 0,
        })
        .returning();
      res.status(201).json(created);
    } catch (err) {
      console.error('Create client error:', err);
      res.status(500).json({ error: 'Failed to add client or partner.' });
    }
  });

  app.patch('/api/admin/clients/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid ID.' });
    const body = req.body || {};
    try {
      const updates: Record<string, unknown> = {};
      if (typeof body.name === 'string') updates.name = body.name.trim();
      if (typeof body.relationshipType === 'string') updates.relationshipType = body.relationshipType.trim();
      if (body.logoUrl !== undefined) updates.logoUrl = body.logoUrl ? String(body.logoUrl).trim() : null;
      if (body.websiteUrl !== undefined) updates.websiteUrl = body.websiteUrl ? String(body.websiteUrl).trim() : null;
      if (typeof body.isVisible === 'boolean') updates.isVisible = body.isVisible;
      if (typeof body.sortOrder === 'number') updates.sortOrder = body.sortOrder;

      const [updated] = await db
        .update(clientsPartners)
        .set(updates)
        .where(eq(clientsPartners.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Partner not found.' });
      res.json(updated);
    } catch (err) {
      console.error('Update client error:', err);
      res.status(500).json({ error: 'Failed to update client or partner.' });
    }
  });

  app.delete('/api/admin/clients/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid ID.' });
    try {
      await db.delete(clientsPartners).where(eq(clientsPartners.id, id));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete client error:', err);
      res.status(500).json({ error: 'Failed to delete client or partner.' });
    }
  });

  // Admin Inquiries management
  app.patch('/api/admin/inquiries/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid inquiry ID.' });
    const body = req.body || {};
    try {
      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof body.status === 'string') updates.status = body.status.trim();
      if (body.internalNotes !== undefined) {
        updates.internalNotes = body.internalNotes ? String(body.internalNotes) : null;
      }
      const [updated] = await db.update(inquiries).set(updates).where(eq(inquiries.id, id)).returning();
      if (!updated) return res.status(404).json({ error: 'Inquiry not found.' });
      res.json(updated);
    } catch (err) {
      console.error('Update inquiry error:', err);
      res.status(500).json({ error: 'Failed to update inquiry.' });
    }
  });

  app.delete('/api/admin/inquiries/:id', requireAdminAuth, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: 'Invalid inquiry ID.' });
    try {
      await db.delete(inquiries).where(eq(inquiries.id, id));
      res.json({ ok: true });
    } catch (err) {
      console.error('Delete inquiry error:', err);
      res.status(500).json({ error: 'Failed to delete inquiry.' });
    }
  });

  // Admin Site Settings update
  app.put('/api/admin/settings', requireAdminAuth, async (req, res) => {
    const body = req.body || {};
    try {
      await ensureDatabaseSeeded();
      const [updated] = await db
        .update(siteSettings)
        .set({
          companyName: String(body.companyName || 'Design Procurement Ltd.').trim(),
          registrationNumber: String(body.registrationNumber || 'RC 1654382').trim(),
          tagline: String(body.tagline || '').trim(),
          vision: String(body.vision || '').trim(),
          mission: String(body.mission || '').trim(),
          coreValues: Array.isArray(body.coreValues) ? body.coreValues : [],
          heroHeading: String(body.heroHeading || '').trim(),
          heroSubheading: String(body.heroSubheading || '').trim(),
          heroImageUrl: body.heroImageUrl ? String(body.heroImageUrl).trim() : null,
          introHeading: String(body.introHeading || '').trim(),
          introBody: String(body.introBody || '').trim(),
          introImageUrl: body.introImageUrl ? String(body.introImageUrl).trim() : null,
          aboutImageUrl: body.aboutImageUrl ? String(body.aboutImageUrl).trim() : null,
          procurementImageUrl: body.procurementImageUrl ? String(body.procurementImageUrl).trim() : null,
          ctaHeading: String(body.ctaHeading || '').trim(),
          ctaBody: String(body.ctaBody || '').trim(),
          footerDescription: String(body.footerDescription || '').trim(),
          email: String(body.email || '').trim(),
          whatsappNumber: String(body.whatsappNumber || '').trim(),
          phones: Array.isArray(body.phones) ? body.phones : [],
          offices: Array.isArray(body.offices) ? body.offices : [],
          seoTitle: String(body.seoTitle || '').trim(),
          seoDescription: String(body.seoDescription || '').trim(),
          updatedAt: new Date(),
        })
        .where(eq(siteSettings.key, 'default'))
        .returning();

      res.json(updated);
    } catch (err) {
      console.error('Update settings error:', err);
      res.status(500).json({ error: 'Failed to save website settings.' });
    }
  });

  // Vite Dev Middleware or Production Static Serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Design Procurement Ltd. server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
