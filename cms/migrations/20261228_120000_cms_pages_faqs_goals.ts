import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_pages_tone" AS ENUM('white', 'mist', 'teal', 'navy');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    DO $$ BEGIN
      CREATE TYPE "public"."enum_pages_gallery_layout" AS ENUM('wide', 'tall', 'half', 'normal');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE TABLE IF NOT EXISTS "goals" (
      "id" serial PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL,
      "slug" varchar NOT NULL,
      "order" numeric DEFAULT 0,
      "hidden" boolean,
      "group" varchar NOT NULL,
      "blurb" varchar,
      "seo_title" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "goals_texts" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer NOT NULL,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "text" varchar
    );

    CREATE TABLE IF NOT EXISTS "faqs" (
      "id" serial PRIMARY KEY NOT NULL,
      "question" varchar NOT NULL,
      "answer" varchar NOT NULL,
      "order" numeric DEFAULT 0,
      "hidden" boolean,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "slug" varchar NOT NULL,
      "accent" varchar,
      "heading" varchar,
      "numeral" varchar,
      "tone" "enum_pages_tone" DEFAULT 'white',
      "intro" varchar,
      "hero_image_id" integer,
      "hero_image_fallback" varchar,
      "hero_image_alt" varchar,
      "body" varchar,
      "list_section_title" varchar,
      "list_section_body" varchar,
      "secondary_section_title" varchar,
      "secondary_section_body" varchar,
      "cta_note" varchar,
      "cta_label" varchar,
      "cta_url" varchar,
      "seo_title" varchar,
      "seo_desc" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_timeline" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "year" varchar NOT NULL,
      "text" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_cards" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "text" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_steps" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "text" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_list_section_items" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "text" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_secondary_section_items" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "text" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_gallery" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "image_id" integer,
      "fallback_url" varchar,
      "caption" varchar NOT NULL,
      "layout" "enum_pages_gallery_layout" DEFAULT 'normal'
    );

    CREATE TABLE IF NOT EXISTS "pages_locations" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "phone" varchar
    );

    CREATE TABLE IF NOT EXISTS "pages_locations_lines" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "text" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_sections" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "heading" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "pages_sections_paragraphs" (
      "_order" integer NOT NULL,
      "_parent_id" varchar NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "text" varchar NOT NULL
    );

    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "b2b_card_kicker" varchar DEFAULT 'For business';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "b2b_card_accent" varchar DEFAULT 'Buying for your';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "b2b_card_heading" varchar DEFAULT 'BUSINESS?';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "b2b_card_body" varchar;
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "b2b_card_button_label" varchar DEFAULT 'Request a quote';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "b2b_card_compact_text" varchar DEFAULT 'Buying for a stable, farm or shop? Request a quote.';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "consult_panel_kicker" varchar DEFAULT 'Custom feed formulations';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "consult_panel_accent" varchar DEFAULT 'Formulated';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "consult_panel_heading" varchar DEFAULT 'ON REQUEST.';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "consult_panel_body" varchar;
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "consult_panel_button_label" varchar DEFAULT 'Speak with our team';

    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "goals_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "pages_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "faqs_id" integer;

    DO $$ BEGIN
      ALTER TABLE "goals_texts" ADD CONSTRAINT "goals_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."goals"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages" ADD CONSTRAINT "pages_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_timeline" ADD CONSTRAINT "pages_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_cards" ADD CONSTRAINT "pages_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_steps" ADD CONSTRAINT "pages_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_list_section_items" ADD CONSTRAINT "pages_list_section_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_secondary_section_items" ADD CONSTRAINT "pages_secondary_section_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_gallery" ADD CONSTRAINT "pages_gallery_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_gallery" ADD CONSTRAINT "pages_gallery_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_locations" ADD CONSTRAINT "pages_locations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_locations_lines" ADD CONSTRAINT "pages_locations_lines_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_locations"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_sections" ADD CONSTRAINT "pages_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "pages_sections_paragraphs" ADD CONSTRAINT "pages_sections_paragraphs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_sections"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_goals_fk" FOREIGN KEY ("goals_id") REFERENCES "public"."goals"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE UNIQUE INDEX IF NOT EXISTS "goals_slug_idx" ON "goals" USING btree ("slug");
    CREATE INDEX IF NOT EXISTS "goals_updated_at_idx" ON "goals" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "goals_created_at_idx" ON "goals" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "goals_texts_order_parent" ON "goals_texts" USING btree ("order","parent_id");
    CREATE INDEX IF NOT EXISTS "faqs_updated_at_idx" ON "faqs" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "faqs_created_at_idx" ON "faqs" USING btree ("created_at");
    CREATE UNIQUE INDEX IF NOT EXISTS "pages_slug_idx" ON "pages" USING btree ("slug");
    CREATE INDEX IF NOT EXISTS "pages_hero_image_idx" ON "pages" USING btree ("hero_image_id");
    CREATE INDEX IF NOT EXISTS "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "pages_created_at_idx" ON "pages" USING btree ("created_at");
    CREATE INDEX IF NOT EXISTS "pages_timeline_order_idx" ON "pages_timeline" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_timeline_parent_id_idx" ON "pages_timeline" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_cards_order_idx" ON "pages_cards" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_cards_parent_id_idx" ON "pages_cards" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_steps_order_idx" ON "pages_steps" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_steps_parent_id_idx" ON "pages_steps" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_list_section_items_order_idx" ON "pages_list_section_items" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_list_section_items_parent_id_idx" ON "pages_list_section_items" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_secondary_section_items_order_idx" ON "pages_secondary_section_items" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_secondary_section_items_parent_id_idx" ON "pages_secondary_section_items" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_gallery_order_idx" ON "pages_gallery" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_gallery_parent_id_idx" ON "pages_gallery" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_gallery_image_idx" ON "pages_gallery" USING btree ("image_id");
    CREATE INDEX IF NOT EXISTS "pages_locations_order_idx" ON "pages_locations" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_locations_parent_id_idx" ON "pages_locations" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_locations_lines_order_idx" ON "pages_locations_lines" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_locations_lines_parent_id_idx" ON "pages_locations_lines" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_sections_order_idx" ON "pages_sections" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_sections_parent_id_idx" ON "pages_sections" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "pages_sections_paragraphs_order_idx" ON "pages_sections_paragraphs" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "pages_sections_paragraphs_parent_id_idx" ON "pages_sections_paragraphs" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_goals_id_idx" ON "payload_locked_documents_rels" USING btree ("goals_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_faqs_id_idx" ON "payload_locked_documents_rels" USING btree ("faqs_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "pages_sections_paragraphs" CASCADE;
    DROP TABLE IF EXISTS "pages_sections" CASCADE;
    DROP TABLE IF EXISTS "pages_locations_lines" CASCADE;
    DROP TABLE IF EXISTS "pages_locations" CASCADE;
    DROP TABLE IF EXISTS "pages_gallery" CASCADE;
    DROP TABLE IF EXISTS "pages_secondary_section_items" CASCADE;
    DROP TABLE IF EXISTS "pages_list_section_items" CASCADE;
    DROP TABLE IF EXISTS "pages_steps" CASCADE;
    DROP TABLE IF EXISTS "pages_cards" CASCADE;
    DROP TABLE IF EXISTS "pages_timeline" CASCADE;
    DROP TABLE IF EXISTS "pages" CASCADE;
    DROP TABLE IF EXISTS "faqs" CASCADE;
    DROP TABLE IF EXISTS "goals_texts" CASCADE;
    DROP TABLE IF EXISTS "goals" CASCADE;
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "goals_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "pages_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "faqs_id";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "b2b_card_kicker";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "b2b_card_accent";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "b2b_card_heading";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "b2b_card_body";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "b2b_card_button_label";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "b2b_card_compact_text";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "consult_panel_kicker";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "consult_panel_accent";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "consult_panel_heading";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "consult_panel_body";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "consult_panel_button_label";
    DROP TYPE IF EXISTS "public"."enum_pages_tone";
    DROP TYPE IF EXISTS "public"."enum_pages_gallery_layout";
  `);
}
