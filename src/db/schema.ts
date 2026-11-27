import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const projects = pgTable(
  'projects',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    category: text('category').notNull(),
    summary: text('summary').notNull(),
    description: text('description').notNull(),
    location: text('location'),
    status: text('status').notNull().default('Profile Showcase'),
    featuredImageUrl: text('featured_image_url'),
    isFeatured: boolean('is_featured').notNull().default(false),
    isPublished: boolean('is_published').notNull().default(true),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('projects_category_idx').on(table.category),
    index('projects_published_idx').on(table.isPublished),
  ]
);

export const projectImages = pgTable(
  'project_images',
  {
    id: serial('id').primaryKey(),
    projectId: integer('project_id')
      .references(() => projects.id, { onDelete: 'cascade' })
      .notNull(),
    imageUrl: text('image_url').notNull(),
    caption: text('caption'),
    altText: text('alt_text').notNull(),
    isFeatured: boolean('is_featured').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('project_images_project_id_idx').on(table.projectId)]
);

export const projectsRelations = relations(projects, ({ many }) => ({
  images: many(projectImages),
}));

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, {
    fields: [projectImages.projectId],
    references: [projects.id],
  }),
}));

export const services = pgTable('services', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  shortDescription: text('short_description').notNull(),
  fullDescription: text('full_description').notNull(),
  capabilities: jsonb('capabilities').$type<string[]>().notNull().default([]),
  benefits: jsonb('benefits').$type<string[]>().notNull().default([]),
  imageUrl: text('image_url'),
  isVisible: boolean('is_visible').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const teamMembers = pgTable('team_members', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  position: text('position').notNull(),
  department: text('department'),
  bio: text('bio'),
  imageUrl: text('image_url'),
  isLeadership: boolean('is_leadership').notNull().default(true),
  isVisible: boolean('is_visible').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const clientsPartners = pgTable('clients_partners', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  relationshipType: text('relationship_type').notNull().default('Client & Partner'),
  logoUrl: text('logo_url'),
  websiteUrl: text('website_url'),
  isVisible: boolean('is_visible').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const inquiries = pgTable(
  'inquiries',
  {
    id: serial('id').primaryKey(),
    inquiryType: text('inquiry_type').notNull().default('general'),
    fullName: text('full_name').notNull(),
    email: text('email').notNull(),
    phone: text('phone').notNull(),
    companyName: text('company_name'),
    serviceRequired: text('service_required'),
    projectLocation: text('project_location'),
    productMaterial: text('product_material'),
    quantity: text('quantity'),
    projectType: text('project_type'),
    estimatedBudget: text('estimated_budget'),
    message: text('message').notNull(),
    status: text('status').notNull().default('New'),
    internalNotes: text('internal_notes'),
    sourcePage: text('source_page'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('inquiries_status_idx').on(table.status),
    index('inquiries_type_idx').on(table.inquiryType),
  ]
);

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

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  companyName: text('company_name').notNull(),
  registrationNumber: text('registration_number').notNull(),
  tagline: text('tagline').notNull(),
  vision: text('vision').notNull(),
  mission: text('mission').notNull(),
  coreValues: jsonb('core_values').$type<CoreValueItem[]>().notNull().default([]),
  heroHeading: text('hero_heading').notNull(),
  heroSubheading: text('hero_subheading').notNull(),
  heroImageUrl: text('hero_image_url'),
  introHeading: text('intro_heading').notNull(),
  introBody: text('intro_body').notNull(),
  introImageUrl: text('intro_image_url'),
  aboutImageUrl: text('about_image_url'),
  procurementImageUrl: text('procurement_image_url'),
  ctaHeading: text('cta_heading').notNull(),
  ctaBody: text('cta_body').notNull(),
  footerDescription: text('footer_description').notNull(),
  email: text('email').notNull(),
  whatsappNumber: text('whatsapp_number').notNull(),
  phones: jsonb('phones').$type<ContactPhone[]>().notNull().default([]),
  offices: jsonb('offices').$type<OfficeLocation[]>().notNull().default([]),
  seoTitle: text('seo_title').notNull(),
  seoDescription: text('seo_description').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').unique(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  role: text('role').notNull().default('admin'),
  passwordHash: text('password_hash'),
  lastLoginAt: timestamp('last_login_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const uploadedAssets = pgTable('uploaded_assets', {
  id: serial('id').primaryKey(),
  filename: text('filename').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  dataBase64: text('data_base64').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
