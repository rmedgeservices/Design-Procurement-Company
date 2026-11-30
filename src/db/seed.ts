import { and, count, eq, isNull } from 'drizzle-orm';
import { db } from './index.ts';
import {
  adminUsers,
  clientsPartners,
  projects,
  services,
  siteSettings,
} from './schema.ts';
import { getAllowedAdminEmails, hashPassword } from '../lib/auth.ts';

let seedPromise: Promise<void> | null = null;
let seeded = false;

const PROJECT_DEFAULT_COVERS: Record<string, string> = {
  'project-vintage': '/src/assets/images/project_vintage_cover_1795363692570.jpg',
  'parthian-partners-project': '/src/assets/images/project_parthian_cover_1795363693145.jpg',
  'renovation-projects': '/src/assets/images/project_renovation_cover_1795363693001.jpg',
  'project-osborne-2': '/src/assets/images/project_osborne_cover_1795363692639.jpg',
  'project-variegate': '/src/assets/images/project_variegate_cover_1795363692856.jpg',
  'dangote-projects': '/src/assets/images/project_dangote_cover_1795363692709.jpg',
};

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seeded) return;
  if (seedPromise) return seedPromise;

  seedPromise = runSeed()
    .then(() => {
      seeded = true;
    })
    .catch((err) => {
      seedPromise = null;
      throw err;
    });

  return seedPromise;
}

async function runSeed(): Promise<void> {
  // 1. Seed Site Settings if absent
  const [{ value: settingsCount }] = await db.select({ value: count() }).from(siteSettings);
  if (Number(settingsCount) === 0) {
    await db
      .insert(siteSettings)
      .values({
        key: 'default',
        companyName: 'Design Procurement Ltd.',
        registrationNumber: 'RC 1654382',
        tagline: 'Building Excellence, Designing the Future.',
        vision:
          'To revolutionize the perception of design and transform the human experience within the built environment through eco-friendly designs and creativity.',
        mission:
          'To pioneer innovative architectural solutions that integrate cutting-edge design, advanced construction techniques and sustainable practices while collaborating closely with clients to realize their aspirations.',
        coreValues: [
          {
            title: 'Innovation',
            description:
              'Applying progressive architectural thinking and modern engineering methodologies to deliver resilient built environments.',
          },
          {
            title: 'Creativity',
            description:
              'Translating complex functional briefs into spatial environments that elevate everyday human experience.',
          },
          {
            title: 'Collaboration',
            description:
              'Working in close alignment with clients, technical consultants, and international suppliers across every milestone.',
          },
          {
            title: 'Excellence',
            description:
              'Enforcing disciplined quality control across architectural documentation, site execution, and material specification.',
          },
          {
            title: 'Sustainability',
            description:
              'Prioritizing eco-friendly design principles and responsible material sourcing for long-term environmental performance.',
          },
        ],
        heroHeading: 'Building Excellence. Designing the Future.',
        heroSubheading:
          'From innovative architectural concepts to construction execution and seamless procurement solutions, we create spaces and deliver solutions that inspire progress.',
        heroImageUrl: '/src/assets/images/hero_architecture_1795362443734.jpg',
        introHeading: 'More Than Construction. We Create Possibilities.',
        introBody:
          'Design Procurement Ltd. is an architectural design, construction, design-and-build, and procurement consultancy. Operating across Lagos, London, and Dubai, we unite concept development, technical planning, disciplined site execution, and international material sourcing into a single cohesive delivery model.',
        introImageUrl: '/src/assets/images/service_design_build_1795362443868.jpg',
        aboutImageUrl: '/src/assets/images/service_real_estate_1795362443079.jpg',
        procurementImageUrl: '/src/assets/images/service_procurement_1795362443368.jpg',
        ctaHeading: "Have a Project in Mind? Let's Build Something Exceptional.",
        ctaBody:
          'Whether you are planning a new development, seeking professional construction services or requiring reliable procurement solutions, our team is ready to discuss your requirements.',
        footerDescription:
          'An innovative architectural design, construction, design-and-build, and procurement company delivering high-quality building solutions and seamless procurement services.',
        email: 'info@dpc.ng',
        whatsappNumber: '+2348132889168',
        phones: [
          { label: 'Nigeria', number: '+234 813 288 9168' },
          { label: 'United Kingdom', number: '+44 7979 90602' },
          { label: 'Dubai', number: '+971 50 712 7573' },
        ],
        offices: [
          {
            city: 'Lagos',
            country: 'Nigeria',
            address: '1 A Alfred Rewane, Ikoyi, Lagos, Nigeria',
            phone: '+234 813 288 9168',
          },
          {
            city: 'London',
            country: 'United Kingdom',
            address: '20–22 Wenlock Road, London N1 7GU, United Kingdom',
            phone: '+44 7979 90602',
          },
          {
            city: 'Dubai',
            country: 'UAE',
            address: 'Parklane Tower 1214, Business Bay, Dubai, UAE',
            phone: '+971 50 712 7573',
          },
        ],
        seoTitle: 'Design Procurement Ltd. | Building Excellence, Designing the Future',
        seoDescription:
          'Design Procurement Ltd. (RC 1654382) delivers architectural design, construction, design-and-build, and procurement solutions across Lagos, London, and Dubai.',
      })
      .onConflictDoNothing();
  }

  // 2. Seed Core Services
  const [{ value: servicesCount }] = await db.select({ value: count() }).from(services);
  if (Number(servicesCount) === 0) {
    await db
      .insert(services)
      .values([
        {
          slug: 'real-estate',
          title: 'Real Estate',
          shortDescription:
            'Concept development, architectural design, detailed architectural plans, and client-centred space planning.',
          fullDescription:
            'Our Real Estate and Architectural Design division translates client objectives into coherent, functional, and environmentally responsive developments. From early-stage feasibility and concept development through detailed architectural plans and interior space planning, every commission is structured for enduring spatial and commercial value.',
          capabilities: [
            'Concept development',
            'Architectural design',
            'Detailed architectural plans',
            'Space planning',
            'Client-centred design solutions',
          ],
          benefits: [
            'Cohesive architectural vision aligned with site and operational goals',
            'Detailed technical documentation ready for authority and build stages',
            'Efficient spatial layouts maximizing functionality and natural light',
          ],
          imageUrl: '/src/assets/images/service_real_estate_1795362443079.jpg',
          isVisible: true,
          sortOrder: 1,
        },
        {
          slug: 'construction',
          title: 'Construction',
          shortDescription:
            'Building construction powered by modern techniques, rigorous quality control, and disciplined project execution.',
          fullDescription:
            'Design Procurement Ltd. executes residential, commercial, and industrial building works with structured site management and technical precision. We combine modern construction techniques with stringent quality control protocols to ensure every structural and finishing phase meets agreed specifications.',
          capabilities: [
            'Building construction',
            'Modern construction techniques',
            'Project execution',
            'Quality control',
            'Construction management',
          ],
          benefits: [
            'Structured site supervision and milestone accountability',
            'Consistent material and workmanship quality assurance',
            'Modern execution methodologies tailored to complex builds',
          ],
          imageUrl: '/src/assets/images/service_construction_1795362443140.jpg',
          isVisible: true,
          sortOrder: 2,
        },
        {
          slug: 'design-and-build',
          title: 'Design & Build',
          shortDescription:
            'Integrated project planning, design coordination, renovations, supervision, and budget and timeline control.',
          fullDescription:
            'Our Design & Build service provides single-point accountability from initial planning through construction completion and bespoke renovations. By uniting design coordination with field execution under one leadership team, we streamline communication, safeguard budgets, and compress delivery timelines.',
          capabilities: [
            'Project planning',
            'Design coordination',
            'Project execution',
            'Renovations',
            'Project supervision',
            'Budget and timeline management',
          ],
          benefits: [
            'Single-point responsibility reducing coordination friction',
            'Transparent budget tracking and schedule discipline',
            'Seamless transition from architectural concept to physical handover',
          ],
          imageUrl: '/src/assets/images/service_design_build_1795362443868.jpg',
          isVisible: true,
          sortOrder: 3,
        },
        {
          slug: 'procurement',
          title: 'Procurement',
          shortDescription:
            'End-to-end material sourcing, supply of goods and raw materials, and international supplier coordination.',
          fullDescription:
            'Procurement is a core pillar of our practice. Leveraging established international supplier networks across Africa, Europe, and the Middle East, we source building materials, specialized architectural finishes, goods, and raw materials directly aligned with project specifications and delivery schedules.',
          capabilities: [
            'End-to-end procurement',
            'Sourcing building materials',
            'Supply of goods and raw materials',
            'International supplier sourcing',
            'Procurement coordination',
            'Supply solutions based on client requirements',
          ],
          benefits: [
            'Direct access to vetted international manufacturers and material suppliers',
            'Specification-verified sourcing matched to architectural and engineering requirements',
            'Coordinated logistics supporting uninterrupted site progress',
          ],
          imageUrl: '/src/assets/images/service_procurement_1795362443368.jpg',
          isVisible: true,
          sortOrder: 4,
        },
      ])
      .onConflictDoNothing();
  }

  // 3. Seed Projects from the official company profile (without inventing unverified costs, dates, or fake photos)
  const [{ value: projectsCount }] = await db.select({ value: count() }).from(projects);
  if (Number(projectsCount) === 0) {
    await db
      .insert(projects)
      .values([
        {
          slug: 'project-vintage',
          title: 'Project Vintage',
          category: 'Architectural Design',
          summary:
            'Featured commission from the Design Procurement Ltd. portfolio showcasing architectural design and spatial execution.',
          description:
            'Project Vintage is part of Design Procurement Ltd.’s documented project portfolio. Full project photography, technical specifications, and location details from the company profile can be updated directly through the Admin Dashboard.',
          location: null,
          status: 'Portfolio Showcase',
          featuredImageUrl: '/src/assets/images/project_vintage_cover_1795363692570.jpg',
          isFeatured: true,
          isPublished: true,
          sortOrder: 1,
        },
        {
          slug: 'parthian-partners-project',
          title: 'Parthian Partners Project',
          category: 'Commercial',
          summary:
            'Corporate commercial project delivered for Parthian Partners, combining spatial planning and high-precision execution.',
          description:
            'Delivered in collaboration with Parthian Partners, this commercial engagement demonstrates Design Procurement Ltd.’s integrated design, renovation, and build execution capabilities. Additional gallery imagery can be uploaded via the Admin Dashboard.',
          location: null,
          status: 'Portfolio Showcase',
          featuredImageUrl: '/src/assets/images/project_parthian_cover_1795363693145.jpg',
          isFeatured: true,
          isPublished: true,
          sortOrder: 2,
        },
        {
          slug: 'renovation-projects',
          title: 'Renovation Projects',
          category: 'Renovation',
          summary:
            'Specialized refurbishment, interior transformation, and structural upgrade commissions executed with design-and-build precision.',
          description:
            'Our Renovation Projects encompass comprehensive interior and structural refurbishments managed from design coordination through material procurement and final supervision.',
          location: null,
          status: 'Portfolio Showcase',
          featuredImageUrl: '/src/assets/images/project_renovation_cover_1795363693001.jpg',
          isFeatured: true,
          isPublished: true,
          sortOrder: 3,
        },
        {
          slug: 'project-osborne-2',
          title: 'Project Osborne 2',
          category: 'Residential',
          summary:
            'Contemporary residential development work featured in the Design Procurement Ltd. corporate profile.',
          description:
            'Project Osborne 2 reflects our commitment to client-centred architectural solutions and quality-controlled construction execution. Upload project photography and detailed documentation from the Admin Dashboard.',
          location: null,
          status: 'Portfolio Showcase',
          featuredImageUrl: '/src/assets/images/project_osborne_cover_1795363692639.jpg',
          isFeatured: true,
          isPublished: true,
          sortOrder: 4,
        },
        {
          slug: 'project-variegate',
          title: 'Project Variegate',
          category: 'Architectural Design',
          summary:
            'Architectural design and spatial development commission from the Design Procurement Ltd. portfolio.',
          description:
            'Project Variegate showcases Design Procurement Ltd.’s approach to concept development, detailed architectural planning, and coordinated delivery.',
          location: null,
          status: 'Portfolio Showcase',
          featuredImageUrl: '/src/assets/images/project_variegate_cover_1795363692856.jpg',
          isFeatured: true,
          isPublished: true,
          sortOrder: 5,
        },
        {
          slug: 'dangote-projects',
          title: 'Dangote Projects',
          category: 'Industrial',
          summary:
            'Industrial construction and procurement support engagements associated with Dangote.',
          description:
            'Our Dangote Projects portfolio highlights Design Procurement Ltd.’s capacity to support large-scale industrial requirements through disciplined construction execution, supply coordination, and material procurement.',
          location: null,
          status: 'Portfolio Showcase',
          featuredImageUrl: '/src/assets/images/project_dangote_cover_1795363692709.jpg',
          isFeatured: true,
          isPublished: true,
          sortOrder: 6,
        },
      ])
      .onConflictDoNothing();
  } else {
    for (const [slug, coverUrl] of Object.entries(PROJECT_DEFAULT_COVERS)) {
      await db
        .update(projects)
        .set({ featuredImageUrl: coverUrl })
        .where(and(eq(projects.slug, slug), isNull(projects.featuredImageUrl)));
    }
  }

  // 4. Seed Clients & Partners (only verified names from brief)
  const [{ value: clientsCount }] = await db.select({ value: count() }).from(clientsPartners);
  if (Number(clientsCount) === 0) {
    await db.insert(clientsPartners).values([
      {
        name: 'Dangote',
        relationshipType: 'Client & Industrial Partner',
        logoUrl: null,
        isVisible: true,
        sortOrder: 1,
      },
      {
        name: 'Parthian Partners',
        relationshipType: 'Corporate Client',
        logoUrl: null,
        isVisible: true,
        sortOrder: 2,
      },
      {
        name: 'Perfil Concrete & Glass',
        relationshipType: 'Technical & Material Partner',
        logoUrl: null,
        isVisible: true,
        sortOrder: 3,
      },
      {
        name: 'Quintana Services',
        relationshipType: 'Project & Supply Partner',
        logoUrl: null,
        isVisible: true,
        sortOrder: 4,
      },
    ]);
  }

  // 6. Seed Authorized Admin Accounts
  const allowedEmails = getAllowedAdminEmails();
  const initialPassword = process.env.ADMIN_INITIAL_PASSWORD;
  const passwordHash =
    initialPassword && initialPassword !== 'CHANGE_ME_STRONG_ADMIN_PASSWORD'
      ? hashPassword(initialPassword)
      : null;

  for (const email of allowedEmails) {
    await db
      .insert(adminUsers)
      .values({
        email,
        name: 'Administrator',
        role: 'admin',
        passwordHash,
      })
      .onConflictDoNothing();
  }
}
