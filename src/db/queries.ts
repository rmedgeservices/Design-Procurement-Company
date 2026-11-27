import { asc, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  clientsPartners,
  inquiries,
  projectImages,
  projects,
  services,
  siteSettings,
  teamMembers,
} from './schema.ts';
import { ensureDatabaseSeeded } from './seed.ts';

export async function getPublicSiteData() {
  try {
    await ensureDatabaseSeeded();
    const [settingsRows, serviceRows, projectRows, imageRows, teamRows, clientRows] = await Promise.all([
      db.select().from(siteSettings).where(eq(siteSettings.key, 'default')).limit(1),
      db
        .select()
        .from(services)
        .where(eq(services.isVisible, true))
        .orderBy(asc(services.sortOrder), asc(services.id)),
      db
        .select()
        .from(projects)
        .where(eq(projects.isPublished, true))
        .orderBy(asc(projects.sortOrder), asc(projects.id)),
      db.select().from(projectImages).orderBy(asc(projectImages.sortOrder), asc(projectImages.id)),
      db
        .select()
        .from(teamMembers)
        .where(eq(teamMembers.isVisible, true))
        .orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id)),
      db
        .select()
        .from(clientsPartners)
        .where(eq(clientsPartners.isVisible, true))
        .orderBy(asc(clientsPartners.sortOrder), asc(clientsPartners.id)),
    ]);

    const imagesByProject = new Map<number, typeof imageRows>();
    for (const img of imageRows) {
      const list = imagesByProject.get(img.projectId) || [];
      list.push(img);
      imagesByProject.set(img.projectId, list);
    }

    const enrichedProjects = projectRows.map((p) => ({
      ...p,
      images: imagesByProject.get(p.id) || [],
    }));

    return {
      settings: settingsRows[0] || null,
      services: serviceRows,
      projects: enrichedProjects,
      teamMembers: teamRows,
      clientsPartners: clientRows,
    };
  } catch (error) {
    console.error('Database query failed in getPublicSiteData:', error);
    throw new Error('Unable to load website content.', { cause: error });
  }
}

export async function getProjectBySlug(slug: string) {
  try {
    await ensureDatabaseSeeded();
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.slug, slug))
      .limit(1);
    if (!project || !project.isPublished) {
      return null;
    }
    const imgs = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, project.id))
      .orderBy(asc(projectImages.sortOrder), asc(projectImages.id));
    const related = await db
      .select()
      .from(projects)
      .where(eq(projects.isPublished, true))
      .orderBy(asc(projects.sortOrder))
      .limit(4);

    return {
      ...project,
      images: imgs,
      relatedProjects: related.filter((r) => r.id !== project.id).slice(0, 3),
    };
  } catch (error) {
    console.error('Database query failed in getProjectBySlug:', error);
    throw new Error('Unable to load project details.', { cause: error });
  }
}

export async function createInquiry(payload: {
  inquiryType: string;
  fullName: string;
  email: string;
  phone: string;
  companyName?: string | null;
  serviceRequired?: string | null;
  projectLocation?: string | null;
  productMaterial?: string | null;
  quantity?: string | null;
  projectType?: string | null;
  estimatedBudget?: string | null;
  message: string;
  sourcePage?: string | null;
}) {
  try {
    await ensureDatabaseSeeded();
    const [created] = await db
      .insert(inquiries)
      .values({
        inquiryType: payload.inquiryType,
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        companyName: payload.companyName || null,
        serviceRequired: payload.serviceRequired || null,
        projectLocation: payload.projectLocation || null,
        productMaterial: payload.productMaterial || null,
        quantity: payload.quantity || null,
        projectType: payload.projectType || null,
        estimatedBudget: payload.estimatedBudget || null,
        message: payload.message,
        sourcePage: payload.sourcePage || null,
        status: 'New',
      })
      .returning();
    return created;
  } catch (error) {
    console.error('Database insert failed in createInquiry:', error);
    throw new Error('Unable to save inquiry submission.', { cause: error });
  }
}

export async function getAdminOverview() {
  try {
    await ensureDatabaseSeeded();
    const [allProjects, allImages, allServices, allTeam, allClients, allInquiries, settingsRows] =
      await Promise.all([
        db.select().from(projects).orderBy(asc(projects.sortOrder), desc(projects.id)),
        db.select().from(projectImages).orderBy(asc(projectImages.sortOrder), asc(projectImages.id)),
        db.select().from(services).orderBy(asc(services.sortOrder), asc(services.id)),
        db.select().from(teamMembers).orderBy(asc(teamMembers.sortOrder), asc(teamMembers.id)),
        db.select().from(clientsPartners).orderBy(asc(clientsPartners.sortOrder), asc(clientsPartners.id)),
        db.select().from(inquiries).orderBy(desc(inquiries.createdAt)),
        db.select().from(siteSettings).where(eq(siteSettings.key, 'default')).limit(1),
      ]);

    const imagesByProject = new Map<number, typeof allImages>();
    for (const img of allImages) {
      const list = imagesByProject.get(img.projectId) || [];
      list.push(img);
      imagesByProject.set(img.projectId, list);
    }

    return {
      stats: {
        totalProjects: allProjects.length,
        publishedProjects: allProjects.filter((p) => p.isPublished).length,
        draftProjects: allProjects.filter((p) => !p.isPublished).length,
        totalInquiries: allInquiries.length,
        newInquiries: allInquiries.filter((i) => i.status === 'New').length,
      },
      projects: allProjects.map((p) => ({
        ...p,
        images: imagesByProject.get(p.id) || [],
      })),
      services: allServices,
      teamMembers: allTeam,
      clientsPartners: allClients,
      inquiries: allInquiries,
      settings: settingsRows[0] || null,
    };
  } catch (error) {
    console.error('Database query failed in getAdminOverview:', error);
    throw new Error('Unable to load administration data.', { cause: error });
  }
}
