export interface ProjectImageItem {
  id: number;
  projectId: number;
  imageUrl: string;
  caption: string | null;
  altText: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface ProjectItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  location: string | null;
  status: string;
  featuredImageUrl: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  images?: ProjectImageItem[];
  relatedProjects?: ProjectItem[];
}

export interface ServiceItem {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  capabilities: string[];
  benefits: string[];
  imageUrl: string | null;
  isVisible: boolean;
  sortOrder: number;
}

export interface TeamMemberItem {
  id: number;
  name: string;
  position: string;
  department: string | null;
  bio: string | null;
  imageUrl: string | null;
  isLeadership: boolean;
  isVisible: boolean;
  sortOrder: number;
}

export interface ClientPartnerItem {
  id: number;
  name: string;
  relationshipType: string;
  logoUrl: string | null;
  websiteUrl: string | null;
  isVisible: boolean;
  sortOrder: number;
}

export interface OfficeLocation {
  city: string;
  country: string;
  address: string;
  phone: string;
}

export interface ContactPhone {
  label: string;
  number: string;
}

export interface CoreValueItem {
  title: string;
  description: string;
}

export interface SiteSettingsData {
  id: number;
  key: string;
  companyName: string;
  registrationNumber: string;
  tagline: string;
  vision: string;
  mission: string;
  coreValues: CoreValueItem[];
  heroHeading: string;
  heroSubheading: string;
  heroImageUrl: string | null;
  introHeading: string;
  introBody: string;
  introImageUrl: string | null;
  aboutImageUrl: string | null;
  procurementImageUrl: string | null;
  ctaHeading: string;
  ctaBody: string;
  footerDescription: string;
  email: string;
  whatsappNumber: string;
  phones: ContactPhone[];
  offices: OfficeLocation[];
  seoTitle: string;
  seoDescription: string;
}

export interface InquiryItem {
  id: number;
  inquiryType: 'general' | 'procurement' | 'construction_design';
  fullName: string;
  email: string;
  phone: string;
  companyName: string | null;
  serviceRequired: string | null;
  projectLocation: string | null;
  productMaterial: string | null;
  quantity: string | null;
  projectType: string | null;
  estimatedBudget: string | null;
  message: string;
  status: string;
  internalNotes: string | null;
  sourcePage: string | null;
  createdAt: string;
}

export interface PublicSiteData {
  settings: SiteSettingsData | null;
  services: ServiceItem[];
  projects: ProjectItem[];
  teamMembers: TeamMemberItem[];
  clientsPartners: ClientPartnerItem[];
}
