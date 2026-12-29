import { MigrateUpArgs, MigrateDownArgs, sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "settings_quote_types" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "settings_quote_locations" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "settings_quote_frequencies" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL
    );

    CREATE TABLE IF NOT EXISTS "settings_emirates" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "label" varchar NOT NULL
    );

    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_card_label" varchar DEFAULT 'Card payment';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_card_desc" varchar DEFAULT 'Pay securely by card on the next page.';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_card_link_desc" varchar DEFAULT 'Payment link sent after order confirmation.';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_cod_label" varchar DEFAULT 'Cash or card on delivery';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_cod_desc" varchar DEFAULT 'Pay when your order arrives.';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_transfer_label" varchar DEFAULT 'Bank transfer';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_transfer_desc" varchar DEFAULT 'Transfer details are shown after you order.';
    ALTER TABLE "settings" ADD COLUMN IF NOT EXISTS "payment_copy_checkout_note" varchar DEFAULT 'Our team will confirm product availability, your delivery date and any delivery charge before payment. Contact us if you need help with your order.';

    ALTER TABLE "footer" ADD COLUMN IF NOT EXISTS "watermark_image_id" integer;
    ALTER TABLE "footer" ADD COLUMN IF NOT EXISTS "copyright" varchar DEFAULT 'Zabeel Feed';

    DO $$ BEGIN
      ALTER TABLE "settings_quote_types" ADD CONSTRAINT "settings_quote_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "settings_quote_locations" ADD CONSTRAINT "settings_quote_locations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "settings_quote_frequencies" ADD CONSTRAINT "settings_quote_frequencies_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "settings_emirates" ADD CONSTRAINT "settings_emirates_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "footer" ADD CONSTRAINT "footer_watermark_image_id_media_id_fk" FOREIGN KEY ("watermark_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE INDEX IF NOT EXISTS "settings_quote_types_order_idx" ON "settings_quote_types" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "settings_quote_types_parent_id_idx" ON "settings_quote_types" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "settings_quote_locations_order_idx" ON "settings_quote_locations" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "settings_quote_locations_parent_id_idx" ON "settings_quote_locations" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "settings_quote_frequencies_order_idx" ON "settings_quote_frequencies" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "settings_quote_frequencies_parent_id_idx" ON "settings_quote_frequencies" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "settings_emirates_order_idx" ON "settings_emirates" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "settings_emirates_parent_id_idx" ON "settings_emirates" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "footer_watermark_image_idx" ON "footer" USING btree ("watermark_image_id");
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP TABLE IF EXISTS "settings_quote_types" CASCADE;
    DROP TABLE IF EXISTS "settings_quote_locations" CASCADE;
    DROP TABLE IF EXISTS "settings_quote_frequencies" CASCADE;
    DROP TABLE IF EXISTS "settings_emirates" CASCADE;
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_card_label";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_card_desc";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_card_link_desc";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_cod_label";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_cod_desc";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_transfer_label";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_transfer_desc";
    ALTER TABLE "settings" DROP COLUMN IF EXISTS "payment_copy_checkout_note";
    ALTER TABLE "footer" DROP COLUMN IF EXISTS "watermark_image_id";
    ALTER TABLE "footer" DROP COLUMN IF EXISTS "copyright";
  `);
}
