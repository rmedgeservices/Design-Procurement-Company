-- Design Procurement Ltd. PostgreSQL Initial Migration
-- Compatible with Cloud SQL for PostgreSQL and Supabase PostgreSQL

CREATE TABLE IF NOT EXISTS "projects" (
  "id" serial PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "title" text NOT NULL,
  "category" text NOT NULL,
  "summary" text NOT NULL,
  "description" text NOT NULL,
  "location" text,
  "status" text DEFAULT 'Profile Showcase' NOT NULL,
  "featured_image_url" text,
  "is_featured" boolean DEFAULT false NOT NULL,
  "is_published" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "project_images" (
  "id" serial PRIMARY KEY NOT NULL,
  "project_id" integer NOT NULL REFERENCES "projects"("id") ON DELETE CASCADE,
  "image_url" text NOT NULL,
  "caption" text,
  "alt_text" text NOT NULL,
  "is_featured" boolean DEFAULT false NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "services" (
  "id" serial PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "title" text NOT NULL,
  "short_description" text NOT NULL,
  "full_description" text NOT NULL,
  "capabilities" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "benefits" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "image_url" text,
  "is_visible" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "team_members" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "position" text NOT NULL,
  "department" text,
  "bio" text,
  "image_url" text,
  "is_leadership" boolean DEFAULT true NOT NULL,
  "is_visible" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "clients_partners" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "relationship_type" text DEFAULT 'Client & Partner' NOT NULL,
  "logo_url" text,
  "website_url" text,
  "is_visible" boolean DEFAULT true NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "inquiries" (
  "id" serial PRIMARY KEY NOT NULL,
  "inquiry_type" text DEFAULT 'general' NOT NULL,
  "full_name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text NOT NULL,
  "company_name" text,
  "service_required" text,
  "project_location" text,
  "product_material" text,
  "quantity" text,
  "project_type" text,
  "estimated_budget" text,
  "message" text NOT NULL,
  "status" text DEFAULT 'New' NOT NULL,
  "internal_notes" text,
  "source_page" text,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "site_settings" (
  "id" serial PRIMARY KEY NOT NULL,
  "key" text NOT NULL UNIQUE,
  "company_name" text NOT NULL,
  "registration_number" text NOT NULL,
  "tagline" text NOT NULL,
  "vision" text NOT NULL,
  "mission" text NOT NULL,
  "core_values" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "hero_heading" text NOT NULL,
  "hero_subheading" text NOT NULL,
  "hero_image_url" text,
  "intro_heading" text NOT NULL,
  "intro_body" text NOT NULL,
  "intro_image_url" text,
  "about_image_url" text,
  "procurement_image_url" text,
  "cta_heading" text NOT NULL,
  "cta_body" text NOT NULL,
  "footer_description" text NOT NULL,
  "email" text NOT NULL,
  "whatsapp_number" text NOT NULL,
  "phones" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "offices" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "seo_title" text NOT NULL,
  "seo_description" text NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "admin_users" (
  "id" serial PRIMARY KEY NOT NULL,
  "uid" text UNIQUE,
  "email" text NOT NULL UNIQUE,
  "name" text NOT NULL,
  "role" text DEFAULT 'admin' NOT NULL,
  "password_hash" text,
  "last_login_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "uploaded_assets" (
  "id" serial PRIMARY KEY NOT NULL,
  "filename" text NOT NULL,
  "mime_type" text NOT NULL,
  "size_bytes" integer NOT NULL,
  "data_base64" text NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "projects_category_idx" ON "projects" ("category");
CREATE INDEX IF NOT EXISTS "projects_published_idx" ON "projects" ("is_published");
CREATE INDEX IF NOT EXISTS "project_images_project_id_idx" ON "project_images" ("project_id");
CREATE INDEX IF NOT EXISTS "inquiries_status_idx" ON "inquiries" ("status");
CREATE INDEX IF NOT EXISTS "inquiries_type_idx" ON "inquiries" ("inquiry_type");
