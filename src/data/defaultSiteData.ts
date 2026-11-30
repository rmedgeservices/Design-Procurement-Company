import type { PublicSiteData } from '../types/site';
import { BUNDLED_IMAGES } from '../lib/mediaAssets';

export interface CapabilityBreakdown {
  title: string;
  detail: string;
}

export interface ServiceProfileMeta {
  subtitle: string;
  sectors: string[];
  deliverables: CapabilityBreakdown[];
  relatedProjectSlugs: string[];
}

export const SERVICE_PROFILE_META: Record<string, ServiceProfileMeta> = {
  'real-estate': {
    subtitle: 'Architectural Design, Spatial Planning & Development Advisory',
    sectors: ['Contemporary Residential', 'Commercial Developments', 'Mixed-Use Spaces'],
    deliverables: [
      {
        title: 'Concept Development',
        detail:
          'Translating site context, client brief, and functional goals into clear architectural massing and design direction.',
      },
      {
        title: 'Architectural Design',
        detail:
          'Developing cohesive exterior envelopes, spatial proportions, and eco-conscious material palettes tailored to the built environment.',
      },
      {
        title: 'Detailed Architectural Plans',
        detail:
          'Producing coordinated technical drawings, floor layouts, elevations, and construction documentation ready for execution.',
      },
      {
        title: 'Space Planning',
        detail:
          'Optimizing circulation, natural daylighting, and functional zoning for residential and corporate environments.',
      },
      {
        title: 'Client-Centred Design Solutions',
        detail:
          'Aligning every architectural decision with client aspirations, operational requirements, and long-term asset durability.',
      },
    ],
    relatedProjectSlugs: ['project-vintage', 'project-osborne-2', 'project-variegate'],
  },
  construction: {
    subtitle: 'Building Execution, Modern Engineering & Site Quality Control',
    sectors: ['Residential Builds', 'Commercial Structures', 'Industrial Facilities'],
    deliverables: [
      {
        title: 'Building Construction',
        detail:
          'Full-scope execution of residential, commercial, and industrial structures from substructure works through finishing.',
      },
      {
        title: 'Modern Construction Techniques',
        detail:
          'Deploying contemporary building methodologies, structural systems, and precision finishing standards.',
      },
      {
        title: 'Project Execution',
        detail:
          'Structured field mobilization, trade coordination, and disciplined site workflows aligned with engineering drawings.',
      },
      {
        title: 'Quality Control',
        detail:
          'Ongoing inspection of structural concrete, steelwork, MEP integration, and architectural finishes against technical specifications.',
      },
      {
        title: 'Construction Management',
        detail:
          'Dedicated site oversight coordinating subcontractors, safety compliance, material staging, and milestone reporting.',
      },
    ],
    relatedProjectSlugs: ['parthian-partners-project', 'dangote-projects', 'project-osborne-2'],
  },
  'design-and-build': {
    subtitle: 'Integrated Turnkey Delivery, Renovations & Schedule Control',
    sectors: ['Corporate Offices', 'Turnkey Developments', 'Interior & Structural Renovations'],
    deliverables: [
      {
        title: 'Project Planning',
        detail:
          'Establishing integrated delivery roadmaps, phasing strategies, and technical feasibility frameworks before mobilization.',
      },
      {
        title: 'Design Coordination',
        detail:
          'Unifying architectural, structural, and building services disciplines under a single accountable team.',
      },
      {
        title: 'Project Execution',
        detail:
          'Seamless transition from approved drawings to physical construction without handoff gaps between designer and contractor.',
      },
      {
        title: 'Renovations',
        detail:
          'Specialized refurbishment, spatial reconfiguration, and modern interior upgrades for commercial and residential properties.',
      },
      {
        title: 'Project Supervision',
        detail:
          'Continuous technical supervision on site to verify build fidelity against architectural intent.',
      },
      {
        title: 'Budget and Timeline Management',
        detail:
          'Proactive cost tracking, procurement scheduling, and milestone governance to protect project budgets and handover dates.',
      },
    ],
    relatedProjectSlugs: ['parthian-partners-project', 'renovation-projects', 'project-vintage'],
  },
  procurement: {
    subtitle: 'Building Materials, Raw Material Supply & Global Sourcing',
    sectors: ['Building Materials', 'Industrial Supply', 'International Freight & Sourcing'],
    deliverables: [
      {
        title: 'End-to-End Procurement',
        detail:
          'Managing vendor identification, technical vetting, order execution, and delivery coordination through to project arrival.',
      },
      {
        title: 'Sourcing Building Materials',
        detail:
          'Direct sourcing of structural materials, glazing systems, stone, concrete components, and architectural finishes.',
      },
      {
        title: 'Supply of Goods and Raw Materials',
        detail:
          'Reliable supply of bulk raw materials, commercial fixtures, and industrial inputs matched to operational demand.',
      },
      {
        title: 'International Supplier Sourcing',
        detail:
          'Leveraging established supplier networks across Nigeria, the United Kingdom, Europe, and the UAE.',
      },
      {
        title: 'Procurement Coordination',
        detail:
          'Synchronizing supplier production lead times, quality verification, and site delivery schedules.',
      },
      {
        title: 'Client-Specific Supply Solutions',
        detail:
          'Tailored procurement programs structured around exact client specifications, quantities, and site logistics.',
      },
    ],
    relatedProjectSlugs: ['dangote-projects', 'parthian-partners-project', 'renovation-projects'],
  },
};

export const DEFAULT_SITE_DATA: PublicSiteData = {
  settings: {
    id: 1,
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
    heroImageUrl: BUNDLED_IMAGES.heroArchitecture,
    introHeading: 'More Than Construction. We Create Possibilities.',
    introBody:
      'Design Procurement Ltd. is an architectural design, construction, design-and-build, and procurement consultancy. Operating across Lagos, London, and Dubai, we unite concept development, technical planning, disciplined site execution, and international material sourcing into a single cohesive delivery model.',
    introImageUrl: BUNDLED_IMAGES.serviceDesignBuild,
    aboutImageUrl: BUNDLED_IMAGES.serviceRealEstate,
    procurementImageUrl: BUNDLED_IMAGES.serviceProcurement,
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
  },
  services: [
    {
      id: 1,
      slug: 'real-estate',
      title: 'Real Estate',
      shortDescription:
        'Concept development, architectural design, detailed architectural plans, space planning, and client-centred design solutions.',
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
      imageUrl: BUNDLED_IMAGES.serviceRealEstate,
      isVisible: true,
      sortOrder: 1,
    },
    {
      id: 2,
      slug: 'construction',
      title: 'Construction',
      shortDescription:
        'Building construction powered by modern construction techniques, project execution, quality control, and construction management.',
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
      imageUrl: BUNDLED_IMAGES.serviceConstruction,
      isVisible: true,
      sortOrder: 2,
    },
    {
      id: 3,
      slug: 'design-and-build',
      title: 'Design & Build',
      shortDescription:
        'Integrated project planning, design coordination, project execution, renovations, supervision, and budget and timeline management.',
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
      imageUrl: BUNDLED_IMAGES.serviceDesignBuild,
      isVisible: true,
      sortOrder: 3,
    },
    {
      id: 4,
      slug: 'procurement',
      title: 'Procurement',
      shortDescription:
        'End-to-end procurement, sourcing building materials, supply of goods and raw materials, and international supplier sourcing.',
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
      imageUrl: BUNDLED_IMAGES.serviceProcurement,
      isVisible: true,
      sortOrder: 4,
    },
  ],
  projects: [
    {
      id: 1,
      slug: 'project-vintage',
      title: 'Project Vintage',
      category: 'Architectural Design',
      summary:
        'Featured commission from the Design Procurement Ltd. portfolio showcasing architectural design and spatial execution.',
      description:
        'Project Vintage is part of Design Procurement Ltd.’s documented project portfolio, demonstrating client-centred architectural concept development, detailed spatial planning, and material execution.',
      location: null,
      status: 'Portfolio Showcase',
      featuredImageUrl: BUNDLED_IMAGES.projectVintage,
      isFeatured: true,
      isPublished: true,
      sortOrder: 1,
      images: [],
    },
    {
      id: 2,
      slug: 'parthian-partners-project',
      title: 'Parthian Partners Project',
      category: 'Commercial',
      summary:
        'Corporate commercial project delivered for Parthian Partners, combining spatial planning and high-precision execution.',
      description:
        'Delivered in collaboration with Parthian Partners, this commercial engagement demonstrates Design Procurement Ltd.’s integrated design, renovation, and build execution capabilities.',
      location: null,
      status: 'Portfolio Showcase',
      featuredImageUrl: BUNDLED_IMAGES.projectParthian,
      isFeatured: true,
      isPublished: true,
      sortOrder: 2,
      images: [],
    },
    {
      id: 3,
      slug: 'renovation-projects',
      title: 'Renovation Projects',
      category: 'Renovation',
      summary:
        'Specialized refurbishment, interior transformation, and structural upgrade commissions executed with design-and-build precision.',
      description:
        'Our Renovation Projects encompass comprehensive interior and structural refurbishments managed from design coordination through material procurement and final supervision.',
      location: null,
      status: 'Portfolio Showcase',
      featuredImageUrl: BUNDLED_IMAGES.projectRenovation,
      isFeatured: true,
      isPublished: true,
      sortOrder: 3,
      images: [],
    },
    {
      id: 4,
      slug: 'project-osborne-2',
      title: 'Project Osborne 2',
      category: 'Residential',
      summary:
        'Contemporary residential development work featured in the Design Procurement Ltd. corporate profile.',
      description:
        'Project Osborne 2 reflects our commitment to client-centred architectural solutions and quality-controlled residential construction execution.',
      location: null,
      status: 'Portfolio Showcase',
      featuredImageUrl: BUNDLED_IMAGES.projectOsborne,
      isFeatured: true,
      isPublished: true,
      sortOrder: 4,
      images: [],
    },
    {
      id: 5,
      slug: 'project-variegate',
      title: 'Project Variegate',
      category: 'Architectural Design',
      summary:
        'Architectural design and spatial development commission from the Design Procurement Ltd. portfolio.',
      description:
        'Project Variegate showcases Design Procurement Ltd.’s approach to concept development, detailed architectural planning, and coordinated delivery.',
      location: null,
      status: 'Portfolio Showcase',
      featuredImageUrl: BUNDLED_IMAGES.projectVariegate,
      isFeatured: true,
      isPublished: true,
      sortOrder: 5,
      images: [],
    },
    {
      id: 6,
      slug: 'dangote-projects',
      title: 'Dangote Projects',
      category: 'Industrial',
      summary:
        'Industrial construction and procurement support engagements associated with Dangote.',
      description:
        'Our Dangote Projects portfolio highlights Design Procurement Ltd.’s capacity to support large-scale industrial requirements through disciplined construction execution, supply coordination, and material procurement.',
      location: null,
      status: 'Portfolio Showcase',
      featuredImageUrl: BUNDLED_IMAGES.projectDangote,
      isFeatured: true,
      isPublished: true,
      sortOrder: 6,
      images: [],
    },
  ],
  teamMembers: [],
  clientsPartners: [
    {
      id: 1,
      name: 'Dangote',
      relationshipType: 'Client & Industrial Partner',
      logoUrl: null,
      websiteUrl: null,
      isVisible: true,
      sortOrder: 1,
    },
    {
      id: 2,
      name: 'Parthian Partners',
      relationshipType: 'Corporate Client',
      logoUrl: null,
      websiteUrl: null,
      isVisible: true,
      sortOrder: 2,
    },
    {
      id: 3,
      name: 'Perfil Concrete & Glass',
      relationshipType: 'Technical & Material Partner',
      logoUrl: null,
      websiteUrl: null,
      isVisible: true,
      sortOrder: 3,
    },
    {
      id: 4,
      name: 'Quintana Services',
      relationshipType: 'Project & Supply Partner',
      logoUrl: null,
      websiteUrl: null,
      isVisible: true,
      sortOrder: 4,
    },
  ],
};
