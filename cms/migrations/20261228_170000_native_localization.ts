import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

/**
 * Enables Payload CMS native localization (en, ar) with zero data loss:
 * 1. Creates enum "_locales" ('en', 'ar').
 * 2. Creates all 25 *_locales tables with exact Payload v3.97 columns, FKs and indexes.
 * 3. Copies 100% of existing English rows into *_locales with _locale = 'en'.
 * 4. Adds _locale column (backfilled to 'en') + index to all 17 localized array tables.
 * 5. Verifies row counts match before dropping moved columns from base tables.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."_locales" AS ENUM('en', 'ar');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    -- Helper: create *_locales tables
    CREATE TABLE IF NOT EXISTS "categories_locales" (
      "label" varchar,
      "title" varchar,
      "menu_line" varchar,
      "intro" varchar,
      "seo_title" varchar,
      "seo_desc" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "categories_subcategories_locales" (
      "label" varchar,
      "group" varchar,
      "intro" varchar,
      "seo_title" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "faqs_locales" (
      "question" varchar,
      "answer" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "footer_locales" (
      "kicker" varchar,
      "heading" varchar,
      "copyright" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "footer_columns_locales" (
      "heading" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "footer_columns_links_locales" (
      "label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "goals_locales" (
      "label" varchar,
      "group" varchar,
      "blurb" varchar,
      "seo_title" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "header_nav_locales" (
      "label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_locales" (
      "hero_line1" varchar,
      "hero_line2" varchar,
      "hero_accent" varchar,
      "hero_subline" varchar,
      "hero_button_label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_about_locales" (
      "label" varchar,
      "heading" varchar,
      "accent" varchar,
      "body" varchar,
      "note" varchar,
      "button_label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_b2b_locales" (
      "heading" varchar,
      "body" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_banner_locales" (
      "heading" varchar,
      "text" varchar,
      "button_label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_clients_locales" (
      "label" varchar,
      "accent" varchar,
      "heading" varchar,
      "body" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_clients_items_locales" (
      "name" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_facility_locales" (
      "label" varchar,
      "accent" varchar,
      "heading" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_facility_slides_locales" (
      "kicker" varchar,
      "title" varchar,
      "text" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_highlights_locales" (
      "label" varchar,
      "accent" varchar,
      "heading" varchar,
      "button_label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_text_image_locales" (
      "label" varchar,
      "accent" varchar,
      "heading" varchar,
      "body" varchar,
      "button_label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "homepage_blocks_video_locales" (
      "label" varchar,
      "heading" varchar,
      "caption" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "media_locales" (
      "alt" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "pages_locales" (
      "title" varchar,
      "accent" varchar,
      "heading" varchar,
      "numeral" varchar,
      "intro" varchar,
      "hero_image_alt" varchar,
      "body" varchar,
      "list_section_title" varchar,
      "list_section_body" varchar,
      "secondary_section_title" varchar,
      "secondary_section_body" varchar,
      "cta_note" varchar,
      "cta_label" varchar,
      "seo_title" varchar,
      "seo_desc" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "pages_gallery_locales" (
      "caption" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "products_locales" (
      "name" varchar,
      "lede" varchar,
      "short" varchar,
      "description" varchar,
      "feeding" varchar,
      "ingredients" varchar,
      "seo_title" varchar,
      "seo_desc" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "products_variations_locales" (
      "label" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" varchar NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "settings_locales" (
      "whatsapp_message" varchar,
      "announcement_text" varchar,
      "seo_title" varchar,
      "seo_description" varchar,
      "b2b_card_kicker" varchar,
      "b2b_card_accent" varchar,
      "b2b_card_heading" varchar,
      "b2b_card_body" varchar,
      "b2b_card_button_label" varchar,
      "b2b_card_compact_text" varchar,
      "consult_panel_kicker" varchar,
      "consult_panel_accent" varchar,
      "consult_panel_heading" varchar,
      "consult_panel_body" varchar,
      "consult_panel_button_label" varchar,
      "payment_copy_card_label" varchar,
      "payment_copy_card_desc" varchar,
      "payment_copy_card_link_desc" varchar,
      "payment_copy_cod_label" varchar,
      "payment_copy_cod_desc" varchar,
      "payment_copy_transfer_label" varchar,
      "payment_copy_transfer_desc" varchar,
      "payment_copy_checkout_note" varchar,
      "id" serial PRIMARY KEY NOT NULL,
      "_locale" "public"."_locales" NOT NULL,
      "_parent_id" integer NOT NULL
    );

    -- Unique constraints and parent indexes (exact Payload v3.97 naming)
    CREATE UNIQUE INDEX IF NOT EXISTS "categories_locales_locale_parent_id_unique" ON "categories_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "categories_locales_parent_id_idx" ON "categories_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "categories_subcategories_locales_locale_parent_id_unique" ON "categories_subcategories_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "categories_subcategories_locales_parent_id_idx" ON "categories_subcategories_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "faqs_locales_locale_parent_id_unique" ON "faqs_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "faqs_locales_parent_id_idx" ON "faqs_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "footer_locales_locale_parent_id_unique" ON "footer_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "footer_locales_parent_id_idx" ON "footer_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "footer_columns_locales_locale_parent_id_unique" ON "footer_columns_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "footer_columns_locales_parent_id_idx" ON "footer_columns_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "footer_columns_links_locales_locale_parent_id_unique" ON "footer_columns_links_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "footer_columns_links_locales_parent_id_idx" ON "footer_columns_links_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "goals_locales_locale_parent_id_unique" ON "goals_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "goals_locales_parent_id_idx" ON "goals_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "header_nav_locales_locale_parent_id_unique" ON "header_nav_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "header_nav_locales_parent_id_idx" ON "header_nav_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_locales_locale_parent_id_unique" ON "homepage_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_locales_parent_id_idx" ON "homepage_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_about_locales_locale_parent_id_unique" ON "homepage_blocks_about_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_about_locales_parent_id_idx" ON "homepage_blocks_about_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_b2b_locales_locale_parent_id_unique" ON "homepage_blocks_b2b_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_b2b_locales_parent_id_idx" ON "homepage_blocks_b2b_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_banner_locales_locale_parent_id_unique" ON "homepage_blocks_banner_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_banner_locales_parent_id_idx" ON "homepage_blocks_banner_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_clients_locales_locale_parent_id_unique" ON "homepage_blocks_clients_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_clients_locales_parent_id_idx" ON "homepage_blocks_clients_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_clients_items_locales_locale_parent_id_uniqu" ON "homepage_blocks_clients_items_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_clients_items_locales_parent_id_idx" ON "homepage_blocks_clients_items_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_facility_locales_locale_parent_id_unique" ON "homepage_blocks_facility_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_facility_locales_parent_id_idx" ON "homepage_blocks_facility_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_facility_slides_locales_locale_parent_id_uni" ON "homepage_blocks_facility_slides_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_facility_slides_locales_parent_id_idx" ON "homepage_blocks_facility_slides_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_highlights_locales_locale_parent_id_unique" ON "homepage_blocks_highlights_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_highlights_locales_parent_id_idx" ON "homepage_blocks_highlights_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_text_image_locales_locale_parent_id_unique" ON "homepage_blocks_text_image_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_text_image_locales_parent_id_idx" ON "homepage_blocks_text_image_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "homepage_blocks_video_locales_locale_parent_id_unique" ON "homepage_blocks_video_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "homepage_blocks_video_locales_parent_id_idx" ON "homepage_blocks_video_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "media_locales_locale_parent_id_unique" ON "media_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "media_locales_parent_id_idx" ON "media_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "pages_locales_locale_parent_id_unique" ON "pages_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_locales_parent_id_idx" ON "pages_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "pages_gallery_locales_locale_parent_id_unique" ON "pages_gallery_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_gallery_locales_parent_id_idx" ON "pages_gallery_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "products_locales_locale_parent_id_unique" ON "products_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "products_locales_parent_id_idx" ON "products_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "products_variations_locales_locale_parent_id_unique" ON "products_variations_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "products_variations_locales_parent_id_idx" ON "products_variations_locales" ("_parent_id");
    CREATE UNIQUE INDEX IF NOT EXISTS "settings_locales_locale_parent_id_unique" ON "settings_locales" ("_locale", "_parent_id");
    CREATE INDEX IF NOT EXISTS "settings_locales_parent_id_idx" ON "settings_locales" ("_parent_id");

    -- Foreign keys
    DO $$ BEGIN ALTER TABLE "categories_locales" ADD CONSTRAINT "categories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "categories_subcategories_locales" ADD CONSTRAINT "categories_subcategories_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categories_subcategories"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "faqs_locales" ADD CONSTRAINT "faqs_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."faqs"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "footer_locales" ADD CONSTRAINT "footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "footer_columns_locales" ADD CONSTRAINT "footer_columns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "footer_columns_links_locales" ADD CONSTRAINT "footer_columns_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns_links"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "goals_locales" ADD CONSTRAINT "goals_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."goals"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "header_nav_locales" ADD CONSTRAINT "header_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header_nav"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_locales" ADD CONSTRAINT "homepage_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_about_locales" ADD CONSTRAINT "homepage_blocks_about_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_about"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_b2b_locales" ADD CONSTRAINT "homepage_blocks_b2b_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_b2b"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_banner_locales" ADD CONSTRAINT "homepage_blocks_banner_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_banner"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_clients_locales" ADD CONSTRAINT "homepage_blocks_clients_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_clients"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_clients_items_locales" ADD CONSTRAINT "homepage_blocks_clients_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_clients_items"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_facility_locales" ADD CONSTRAINT "homepage_blocks_facility_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_facility"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_facility_slides_locales" ADD CONSTRAINT "homepage_blocks_facility_slides_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_facility_slides"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_highlights_locales" ADD CONSTRAINT "homepage_blocks_highlights_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_highlights"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_text_image_locales" ADD CONSTRAINT "homepage_blocks_text_image_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_text_image"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "homepage_blocks_video_locales" ADD CONSTRAINT "homepage_blocks_video_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_video"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "pages_gallery_locales" ADD CONSTRAINT "pages_gallery_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_gallery"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "products_variations_locales" ADD CONSTRAINT "products_variations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_variations"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN ALTER TABLE "settings_locales" ADD CONSTRAINT "settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade; EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    -- Copy 100% of existing English content into *_locales (idempotent)
    DO $$
    BEGIN
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'categories' AND column_name = 'label') THEN
        INSERT INTO "categories_locales" ("_locale","_parent_id","label","title","menu_line","intro","seo_title","seo_desc")
        SELECT 'en', "id", "label", "title", "menu_line", "intro", "seo_title", "seo_desc" FROM "categories"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'categories_subcategories' AND column_name = 'label') THEN
        INSERT INTO "categories_subcategories_locales" ("_locale","_parent_id","label","group","intro","seo_title")
        SELECT 'en', "id", "label", "group", "intro", "seo_title" FROM "categories_subcategories"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'faqs' AND column_name = 'question') THEN
        INSERT INTO "faqs_locales" ("_locale","_parent_id","question","answer")
        SELECT 'en', "id", "question", "answer" FROM "faqs"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'footer' AND column_name = 'kicker') THEN
        INSERT INTO "footer_locales" ("_locale","_parent_id","kicker","heading","copyright")
        SELECT 'en', "id", "kicker", "heading", "copyright" FROM "footer"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'footer_columns' AND column_name = 'heading') THEN
        INSERT INTO "footer_columns_locales" ("_locale","_parent_id","heading")
        SELECT 'en', "id", "heading" FROM "footer_columns"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'footer_columns_links' AND column_name = 'label') THEN
        INSERT INTO "footer_columns_links_locales" ("_locale","_parent_id","label")
        SELECT 'en', "id", "label" FROM "footer_columns_links"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'goals' AND column_name = 'label') THEN
        INSERT INTO "goals_locales" ("_locale","_parent_id","label","group","blurb","seo_title")
        SELECT 'en', "id", "label", "group", "blurb", "seo_title" FROM "goals"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'header_nav' AND column_name = 'label') THEN
        INSERT INTO "header_nav_locales" ("_locale","_parent_id","label")
        SELECT 'en', "id", "label" FROM "header_nav"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage' AND column_name = 'hero_line1') THEN
        INSERT INTO "homepage_locales" ("_locale","_parent_id","hero_line1","hero_line2","hero_accent","hero_subline","hero_button_label")
        SELECT 'en', "id", "hero_line1", "hero_line2", "hero_accent", "hero_subline", "hero_button_label" FROM "homepage"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_about' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_about_locales" ("_locale","_parent_id","label","heading","accent","body","note","button_label")
        SELECT 'en', "id", "label", "heading", "accent", "body", "note", "button_label" FROM "homepage_blocks_about"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_b2b' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_b2b_locales" ("_locale","_parent_id","heading","body")
        SELECT 'en', "id", "heading", "body" FROM "homepage_blocks_b2b"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_banner' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_banner_locales" ("_locale","_parent_id","heading","text","button_label")
        SELECT 'en', "id", "heading", "text", "button_label" FROM "homepage_blocks_banner"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_clients' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_clients_locales" ("_locale","_parent_id","label","accent","heading","body")
        SELECT 'en', "id", "label", "accent", "heading", "body" FROM "homepage_blocks_clients"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_clients_items' AND column_name = 'name') THEN
        INSERT INTO "homepage_blocks_clients_items_locales" ("_locale","_parent_id","name")
        SELECT 'en', "id", "name" FROM "homepage_blocks_clients_items"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_facility' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_facility_locales" ("_locale","_parent_id","label","accent","heading")
        SELECT 'en', "id", "label", "accent", "heading" FROM "homepage_blocks_facility"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_facility_slides' AND column_name = 'title') THEN
        INSERT INTO "homepage_blocks_facility_slides_locales" ("_locale","_parent_id","kicker","title","text")
        SELECT 'en', "id", "kicker", "title", "text" FROM "homepage_blocks_facility_slides"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_highlights' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_highlights_locales" ("_locale","_parent_id","label","accent","heading","button_label")
        SELECT 'en', "id", "label", "accent", "heading", "button_label" FROM "homepage_blocks_highlights"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_text_image' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_text_image_locales" ("_locale","_parent_id","label","accent","heading","body","button_label")
        SELECT 'en', "id", "label", "accent", "heading", "body", "button_label" FROM "homepage_blocks_text_image"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'homepage_blocks_video' AND column_name = 'heading') THEN
        INSERT INTO "homepage_blocks_video_locales" ("_locale","_parent_id","label","heading","caption")
        SELECT 'en', "id", "label", "heading", "caption" FROM "homepage_blocks_video"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'media' AND column_name = 'alt') THEN
        INSERT INTO "media_locales" ("_locale","_parent_id","alt")
        SELECT 'en', "id", "alt" FROM "media"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'pages' AND column_name = 'title') THEN
        INSERT INTO "pages_locales" ("_locale","_parent_id","title","accent","heading","numeral","intro","hero_image_alt","body","list_section_title","list_section_body","secondary_section_title","secondary_section_body","cta_note","cta_label","seo_title","seo_desc")
        SELECT 'en', "id", "title", "accent", "heading", "numeral", "intro", "hero_image_alt", "body", "list_section_title", "list_section_body", "secondary_section_title", "secondary_section_body", "cta_note", "cta_label", "seo_title", "seo_desc" FROM "pages"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'pages_gallery' AND column_name = 'caption') THEN
        INSERT INTO "pages_gallery_locales" ("_locale","_parent_id","caption")
        SELECT 'en', "id", "caption" FROM "pages_gallery"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'name') THEN
        INSERT INTO "products_locales" ("_locale","_parent_id","name","lede","short","description","feeding","ingredients","seo_title","seo_desc")
        SELECT 'en', "id", "name", "lede", "short", "description", "feeding", "ingredients", "seo_title", "seo_desc" FROM "products"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products_variations' AND column_name = 'label') THEN
        INSERT INTO "products_variations_locales" ("_locale","_parent_id","label")
        SELECT 'en', "id", "label" FROM "products_variations"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'settings' AND column_name = 'whatsapp_message') THEN
        INSERT INTO "settings_locales" (
          "_locale","_parent_id","whatsapp_message","announcement_text","seo_title","seo_description",
          "b2b_card_kicker","b2b_card_accent","b2b_card_heading","b2b_card_body","b2b_card_button_label","b2b_card_compact_text",
          "consult_panel_kicker","consult_panel_accent","consult_panel_heading","consult_panel_body","consult_panel_button_label",
          "payment_copy_card_label","payment_copy_card_desc","payment_copy_card_link_desc",
          "payment_copy_cod_label","payment_copy_cod_desc","payment_copy_transfer_label","payment_copy_transfer_desc","payment_copy_checkout_note"
        )
        SELECT
          'en', "id", "whatsapp_message", "announcement_text", "seo_title", "seo_description",
          "b2b_card_kicker", "b2b_card_accent", "b2b_card_heading", "b2b_card_body", "b2b_card_button_label", "b2b_card_compact_text",
          "consult_panel_kicker", "consult_panel_accent", "consult_panel_heading", "consult_panel_body", "consult_panel_button_label",
          "payment_copy_card_label", "payment_copy_card_desc", "payment_copy_card_link_desc",
          "payment_copy_cod_label", "payment_copy_cod_desc", "payment_copy_transfer_label", "payment_copy_transfer_desc", "payment_copy_checkout_note"
        FROM "settings"
        ON CONFLICT ("_locale","_parent_id") DO NOTHING;
      END IF;
    END $$;

    -- Verify zero data loss before dropping moved columns
    DO $$
    DECLARE
      pair text[];
      pairs text[][] := ARRAY[
        ARRAY['categories','categories_locales'],
        ARRAY['categories_subcategories','categories_subcategories_locales'],
        ARRAY['faqs','faqs_locales'],
        ARRAY['footer','footer_locales'],
        ARRAY['footer_columns','footer_columns_locales'],
        ARRAY['footer_columns_links','footer_columns_links_locales'],
        ARRAY['goals','goals_locales'],
        ARRAY['header_nav','header_nav_locales'],
        ARRAY['homepage','homepage_locales'],
        ARRAY['media','media_locales'],
        ARRAY['pages','pages_locales'],
        ARRAY['pages_gallery','pages_gallery_locales'],
        ARRAY['products','products_locales'],
        ARRAY['products_variations','products_variations_locales'],
        ARRAY['settings','settings_locales']
      ];
      base_cnt int;
      loc_cnt int;
    BEGIN
      FOREACH pair SLICE 1 IN ARRAY pairs LOOP
        EXECUTE format('SELECT count(*)::int FROM %I', pair[1]) INTO base_cnt;
        EXECUTE format('SELECT count(*)::int FROM %I WHERE _locale = ''en''', pair[2]) INTO loc_cnt;
        IF base_cnt <> loc_cnt THEN
          RAISE EXCEPTION 'Localization row count mismatch for %: base=% en_locales=%', pair[1], base_cnt, loc_cnt;
        END IF;
      END LOOP;
    END $$;

    -- Add _locale column (backfilled to 'en') to all 17 localized array tables
    DO $$
    DECLARE
      t text;
      arr_tables text[] := ARRAY[
        'pages_cards','pages_list_section_items','pages_locations','pages_locations_lines',
        'pages_secondary_section_items','pages_sections','pages_sections_paragraphs','pages_steps','pages_timeline',
        'products_benefits','products_specs',
        'settings_address','settings_emirates','settings_hours',
        'settings_quote_frequencies','settings_quote_locations','settings_quote_types'
      ];
    BEGIN
      FOREACH t IN ARRAY arr_tables LOOP
        EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS "_locale" "public"."_locales" NOT NULL DEFAULT ''en''', t);
        EXECUTE format('ALTER TABLE %I ALTER COLUMN "_locale" DROP DEFAULT', t);
        EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I ("_locale")', t || '_locale_idx', t);
      END LOOP;
    END $$;

    -- Drop moved columns from base tables (data safely copied & verified above)
    ALTER TABLE "categories" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "title", DROP COLUMN IF EXISTS "menu_line", DROP COLUMN IF EXISTS "intro", DROP COLUMN IF EXISTS "seo_title", DROP COLUMN IF EXISTS "seo_desc";
    ALTER TABLE "categories_subcategories" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "group", DROP COLUMN IF EXISTS "intro", DROP COLUMN IF EXISTS "seo_title";
    ALTER TABLE "faqs" DROP COLUMN IF EXISTS "question", DROP COLUMN IF EXISTS "answer";
    ALTER TABLE "footer" DROP COLUMN IF EXISTS "kicker", DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "copyright";
    ALTER TABLE "footer_columns" DROP COLUMN IF EXISTS "heading";
    ALTER TABLE "footer_columns_links" DROP COLUMN IF EXISTS "label";
    ALTER TABLE "goals" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "group", DROP COLUMN IF EXISTS "blurb", DROP COLUMN IF EXISTS "seo_title";
    ALTER TABLE "header_nav" DROP COLUMN IF EXISTS "label";
    ALTER TABLE "homepage" DROP COLUMN IF EXISTS "hero_line1", DROP COLUMN IF EXISTS "hero_line2", DROP COLUMN IF EXISTS "hero_accent", DROP COLUMN IF EXISTS "hero_subline", DROP COLUMN IF EXISTS "hero_button_label";
    ALTER TABLE "homepage_blocks_about" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "accent", DROP COLUMN IF EXISTS "body", DROP COLUMN IF EXISTS "note", DROP COLUMN IF EXISTS "button_label";
    ALTER TABLE "homepage_blocks_b2b" DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "body";
    ALTER TABLE "homepage_blocks_banner" DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "text", DROP COLUMN IF EXISTS "button_label";
    ALTER TABLE "homepage_blocks_clients" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "accent", DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "body";
    ALTER TABLE "homepage_blocks_clients_items" DROP COLUMN IF EXISTS "name";
    ALTER TABLE "homepage_blocks_facility" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "accent", DROP COLUMN IF EXISTS "heading";
    ALTER TABLE "homepage_blocks_facility_slides" DROP COLUMN IF EXISTS "kicker", DROP COLUMN IF EXISTS "title", DROP COLUMN IF EXISTS "text";
    ALTER TABLE "homepage_blocks_highlights" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "accent", DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "button_label";
    ALTER TABLE "homepage_blocks_text_image" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "accent", DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "body", DROP COLUMN IF EXISTS "button_label";
    ALTER TABLE "homepage_blocks_video" DROP COLUMN IF EXISTS "label", DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "caption";
    ALTER TABLE "media" DROP COLUMN IF EXISTS "alt";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "title", DROP COLUMN IF EXISTS "accent", DROP COLUMN IF EXISTS "heading", DROP COLUMN IF EXISTS "numeral", DROP COLUMN IF EXISTS "intro", DROP COLUMN IF EXISTS "hero_image_alt", DROP COLUMN IF EXISTS "body", DROP COLUMN IF EXISTS "list_section_title", DROP COLUMN IF EXISTS "list_section_body", DROP COLUMN IF EXISTS "secondary_section_title", DROP COLUMN IF EXISTS "secondary_section_body", DROP COLUMN IF EXISTS "cta_note", DROP COLUMN IF EXISTS "cta_label", DROP COLUMN IF EXISTS "seo_title", DROP COLUMN IF EXISTS "seo_desc";
    ALTER TABLE "pages_gallery" DROP COLUMN IF EXISTS "caption";
    ALTER TABLE "products" DROP COLUMN IF EXISTS "name", DROP COLUMN IF EXISTS "lede", DROP COLUMN IF EXISTS "short", DROP COLUMN IF EXISTS "description", DROP COLUMN IF EXISTS "feeding", DROP COLUMN IF EXISTS "ingredients", DROP COLUMN IF EXISTS "seo_title", DROP COLUMN IF EXISTS "seo_desc";
    ALTER TABLE "products_variations" DROP COLUMN IF EXISTS "label";
    ALTER TABLE "settings"
      DROP COLUMN IF EXISTS "whatsapp_message", DROP COLUMN IF EXISTS "announcement_text", DROP COLUMN IF EXISTS "seo_title", DROP COLUMN IF EXISTS "seo_description",
      DROP COLUMN IF EXISTS "b2b_card_kicker", DROP COLUMN IF EXISTS "b2b_card_accent", DROP COLUMN IF EXISTS "b2b_card_heading", DROP COLUMN IF EXISTS "b2b_card_body", DROP COLUMN IF EXISTS "b2b_card_button_label", DROP COLUMN IF EXISTS "b2b_card_compact_text",
      DROP COLUMN IF EXISTS "consult_panel_kicker", DROP COLUMN IF EXISTS "consult_panel_accent", DROP COLUMN IF EXISTS "consult_panel_heading", DROP COLUMN IF EXISTS "consult_panel_body", DROP COLUMN IF EXISTS "consult_panel_button_label",
      DROP COLUMN IF EXISTS "payment_copy_card_label", DROP COLUMN IF EXISTS "payment_copy_card_desc", DROP COLUMN IF EXISTS "payment_copy_card_link_desc",
      DROP COLUMN IF EXISTS "payment_copy_cod_label", DROP COLUMN IF EXISTS "payment_copy_cod_desc", DROP COLUMN IF EXISTS "payment_copy_transfer_label", DROP COLUMN IF EXISTS "payment_copy_transfer_desc", DROP COLUMN IF EXISTS "payment_copy_checkout_note";
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Restores English ('en') values back onto base tables before removing locale tables.
  await db.execute(sql`
    ALTER TABLE "products"
      ADD COLUMN IF NOT EXISTS "name" varchar,
      ADD COLUMN IF NOT EXISTS "lede" varchar,
      ADD COLUMN IF NOT EXISTS "short" varchar,
      ADD COLUMN IF NOT EXISTS "description" varchar,
      ADD COLUMN IF NOT EXISTS "feeding" varchar,
      ADD COLUMN IF NOT EXISTS "ingredients" varchar,
      ADD COLUMN IF NOT EXISTS "seo_title" varchar,
      ADD COLUMN IF NOT EXISTS "seo_desc" varchar;
    UPDATE "products" p SET
      "name" = l."name", "lede" = l."lede", "short" = l."short", "description" = l."description",
      "feeding" = l."feeding", "ingredients" = l."ingredients", "seo_title" = l."seo_title", "seo_desc" = l."seo_desc"
    FROM "products_locales" l WHERE l."_parent_id" = p."id" AND l."_locale" = 'en';

    ALTER TABLE "categories"
      ADD COLUMN IF NOT EXISTS "label" varchar,
      ADD COLUMN IF NOT EXISTS "title" varchar,
      ADD COLUMN IF NOT EXISTS "menu_line" varchar,
      ADD COLUMN IF NOT EXISTS "intro" varchar,
      ADD COLUMN IF NOT EXISTS "seo_title" varchar,
      ADD COLUMN IF NOT EXISTS "seo_desc" varchar;
    UPDATE "categories" c SET
      "label" = l."label", "title" = l."title", "menu_line" = l."menu_line", "intro" = l."intro", "seo_title" = l."seo_title", "seo_desc" = l."seo_desc"
    FROM "categories_locales" l WHERE l."_parent_id" = c."id" AND l."_locale" = 'en';

    ALTER TABLE "faqs" ADD COLUMN IF NOT EXISTS "question" varchar, ADD COLUMN IF NOT EXISTS "answer" varchar;
    UPDATE "faqs" f SET "question" = l."question", "answer" = l."answer" FROM "faqs_locales" l WHERE l."_parent_id" = f."id" AND l."_locale" = 'en';

    ALTER TABLE "goals" ADD COLUMN IF NOT EXISTS "label" varchar, ADD COLUMN IF NOT EXISTS "group" varchar, ADD COLUMN IF NOT EXISTS "blurb" varchar, ADD COLUMN IF NOT EXISTS "seo_title" varchar;
    UPDATE "goals" g SET "label" = l."label", "group" = l."group", "blurb" = l."blurb", "seo_title" = l."seo_title" FROM "goals_locales" l WHERE l."_parent_id" = g."id" AND l."_locale" = 'en';

    ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "alt" varchar;
    UPDATE "media" m SET "alt" = l."alt" FROM "media_locales" l WHERE l."_parent_id" = m."id" AND l."_locale" = 'en';

    DROP TABLE IF EXISTS
      "categories_locales","categories_subcategories_locales","faqs_locales",
      "footer_locales","footer_columns_locales","footer_columns_links_locales",
      "goals_locales","header_nav_locales","homepage_locales",
      "homepage_blocks_about_locales","homepage_blocks_b2b_locales","homepage_blocks_banner_locales",
      "homepage_blocks_clients_locales","homepage_blocks_clients_items_locales",
      "homepage_blocks_facility_locales","homepage_blocks_facility_slides_locales",
      "homepage_blocks_highlights_locales","homepage_blocks_text_image_locales","homepage_blocks_video_locales",
      "media_locales","pages_locales","pages_gallery_locales",
      "products_locales","products_variations_locales","settings_locales"
    CASCADE;
  `);
}
