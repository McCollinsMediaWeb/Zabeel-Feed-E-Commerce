import { type MigrateUpArgs, type MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_orders_payment_status" AS ENUM('pending', 'paid', 'failed', 'refunded');
  CREATE TYPE "public"."enum_orders_fulfilment" AS ENUM('new', 'confirmed', 'packed', 'dispatched', 'delivered', 'cancelled');
  CREATE TYPE "public"."enum_orders_payment_method" AS ENUM('card', 'cod', 'transfer');
  CREATE TYPE "public"."enum_quotes_status" AS ENUM('new', 'contacted', 'quoted', 'won', 'lost');
  CREATE TYPE "public"."enum_customers_type" AS ENUM('retail', 'trade');
  CREATE TYPE "public"."enum_products_placements_category" AS ENUM('horses', 'camels', 'livestock', 'birds', 'exotics', 'poultry', 'supplements', 'fibres', 'cereals');
  CREATE TYPE "public"."enum_products_status" AS ENUM('published', 'draft');
  CREATE TYPE "public"."enum_discounts_type" AS ENUM('percent', 'fixed');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'manager', 'editor', 'sales');
  CREATE TYPE "public"."enum_settings_animations" AS ENUM('on', 'subtle', 'off');
  CREATE TYPE "public"."enum_settings_checkout" AS ENUM('on', 'off');
  CREATE TYPE "public"."enum_homepage_blocks_about_tone" AS ENUM('white', 'mist', 'teal', 'navy');
  CREATE TYPE "public"."enum_homepage_blocks_about_animation" AS ENUM('fade-up', 'fade', 'none');
  CREATE TYPE "public"."enum_homepage_blocks_highlights_tone" AS ENUM('white', 'mist', 'teal', 'navy');
  CREATE TYPE "public"."enum_homepage_blocks_highlights_animation" AS ENUM('fade-up', 'fade', 'none');
  CREATE TYPE "public"."enum_homepage_blocks_clients_tone" AS ENUM('white', 'mist', 'teal', 'navy');
  CREATE TYPE "public"."enum_homepage_blocks_clients_animation" AS ENUM('fade-up', 'fade', 'none');
  CREATE TYPE "public"."enum_homepage_blocks_video_tone" AS ENUM('white', 'mist', 'teal', 'navy');
  CREATE TYPE "public"."enum_homepage_blocks_video_animation" AS ENUM('fade-up', 'fade', 'none');
  CREATE TYPE "public"."enum_homepage_blocks_text_image_tone" AS ENUM('white', 'mist', 'teal', 'navy');
  CREATE TYPE "public"."enum_homepage_blocks_text_image_animation" AS ENUM('fade-up', 'fade', 'none');
  CREATE TYPE "public"."enum_homepage_blocks_text_image_image_side" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_homepage_hero_media" AS ENUM('video', 'image');
  CREATE TYPE "public"."enum_homepage_hero_align" AS ENUM('left', 'right');
  CREATE TYPE "public"."enum_integrations_card_mode" AS ENUM('sandbox', 'live');
  CREATE TYPE "public"."enum_integrations_logistics_provider" AS ENUM('none', 'webhook', 'aramex', 'quiqup');
  CREATE TYPE "public"."enum_integrations_logistics_send_when" AS ENUM('confirmed', 'packed');
  CREATE TYPE "public"."enum_integrations_crm_provider" AS ENUM('none', 'webhook', 'hubspot', 'zoho');
  CREATE TABLE "orders_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"pack" varchar,
  	"qty" numeric NOT NULL,
  	"price" numeric NOT NULL,
  	"product_id" integer,
  	"slug" varchar
  );
  
  CREATE TABLE "orders_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"at" timestamp(3) with time zone,
  	"text" varchar
  );
  
  CREATE TABLE "orders" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order_number" varchar NOT NULL,
  	"payment_status" "enum_orders_payment_status" DEFAULT 'pending',
  	"fulfilment" "enum_orders_fulfilment" DEFAULT 'new',
  	"subtotal" numeric,
  	"discount" numeric DEFAULT 0,
  	"delivery" numeric DEFAULT 0,
  	"total" numeric,
  	"discount_code" varchar,
  	"currency" varchar DEFAULT 'AED',
  	"customer_id" integer,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"company" varchar,
  	"address_emirate" varchar,
  	"address_area" varchar,
  	"address_line" varchar,
  	"notes" varchar,
  	"payment_method" "enum_orders_payment_method",
  	"gateway_ref" varchar,
  	"payment_link" varchar,
  	"paid_at" timestamp(3) with time zone,
  	"courier" varchar,
  	"tracking_number" varchar,
  	"tracking_url" varchar,
  	"sent_to_courier" timestamp(3) with time zone,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "quotes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"ref" varchar,
  	"status" "enum_quotes_status" DEFAULT 'new',
  	"assigned_to_id" integer,
  	"company" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"type" varchar,
  	"location" varchar,
  	"products" varchar,
  	"quantity" varchar,
  	"frequency" varchar,
  	"message" varchar,
  	"quoted_value" numeric,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "quotes_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "customers_addresses" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"emirate" varchar,
  	"area" varchar,
  	"line" varchar
  );
  
  CREATE TABLE "customers_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "customers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"phone" varchar,
  	"type" "enum_customers_type" DEFAULT 'retail',
  	"company" varchar,
  	"staff_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "customers_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "products_benefits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar NOT NULL
  );
  
  CREATE TABLE "products_legacy_images" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "products_variations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"price" numeric NOT NULL,
  	"sku" varchar,
  	"stock_qty" numeric,
  	"legacy_id" numeric
  );
  
  CREATE TABLE "products_placements" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"category" "enum_products_placements_category" NOT NULL,
  	"subcategory" varchar
  );
  
  CREATE TABLE "products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"status" "enum_products_status" DEFAULT 'published' NOT NULL,
  	"slug" varchar NOT NULL,
  	"featured" boolean,
  	"lede" varchar,
  	"short" varchar,
  	"description" varchar,
  	"feeding" varchar,
  	"ingredients" varchar,
  	"vet_advice" boolean,
  	"price" numeric,
  	"compare_at" numeric,
  	"sku" varchar,
  	"price_on_request" boolean,
  	"in_stock" boolean DEFAULT true,
  	"stock_qty" numeric,
  	"seo_title" varchar,
  	"seo_desc" varchar,
  	"legacy_id" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "products_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "products_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "categories_subcategories" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"group" varchar,
  	"hidden" boolean,
  	"intro" varchar,
  	"seo_title" varchar
  );
  
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"order" numeric DEFAULT 0,
  	"hidden" boolean,
  	"title" varchar,
  	"menu_line" varchar,
  	"intro" varchar,
  	"image_id" integer,
  	"seo_title" varchar,
  	"seo_desc" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "discounts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"type" "enum_discounts_type" DEFAULT 'percent',
  	"value" numeric NOT NULL,
  	"min_spend" numeric,
  	"expires" timestamp(3) with time zone,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_wide_url" varchar,
  	"sizes_wide_width" numeric,
  	"sizes_wide_height" numeric,
  	"sizes_wide_mime_type" varchar,
  	"sizes_wide_filesize" numeric,
  	"sizes_wide_filename" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"phone" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"orders_id" integer,
  	"quotes_id" integer,
  	"customers_id" integer,
  	"products_id" integer,
  	"categories_id" integer,
  	"discounts_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"customers_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "settings_address" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"line" varchar
  );
  
  CREATE TABLE "settings_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"line" varchar
  );
  
  CREATE TABLE "settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer,
  	"logo_light_id" integer,
  	"logo_height_mobile" numeric DEFAULT 48,
  	"logo_height_desktop" numeric DEFAULT 38,
  	"colors_teal" varchar DEFAULT '#102e30',
  	"colors_aqua" varchar DEFAULT '#00b6b5',
  	"colors_navy" varchar DEFAULT '#070b20',
  	"colors_ink" varchar DEFAULT '#0b1230',
  	"colors_mist" varchar DEFAULT '#e3e6eb',
  	"email" varchar DEFAULT 'info@zabeelfeed.ae',
  	"phone" varchar DEFAULT '+971 4 282 7491',
  	"whatsapp" varchar DEFAULT '971551866570',
  	"whatsapp_message" varchar DEFAULT 'Hello Zabeel Feed, I have a question.',
  	"instagram" varchar DEFAULT 'https://www.instagram.com/zabeelfeed/',
  	"facebook" varchar,
  	"arabic_url" varchar DEFAULT 'https://zabeelfeed.com/ar/',
  	"announcement_enabled" boolean,
  	"announcement_text" varchar,
  	"announcement_url" varchar,
  	"chatbot" boolean DEFAULT true,
  	"whatsapp_button" boolean DEFAULT true,
  	"b2b_cards" boolean DEFAULT true,
  	"animations" "enum_settings_animations" DEFAULT 'on',
  	"checkout" "enum_settings_checkout" DEFAULT 'on',
  	"seo_title" varchar DEFAULT 'Animal feed UAE | Zabeel Feed',
  	"seo_description" varchar,
  	"share_image_id" integer,
  	"allow_indexing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "header_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL,
  	"mega" boolean,
  	"hidden" boolean
  );
  
  CREATE TABLE "header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"show_search" boolean DEFAULT true,
  	"show_phone" boolean DEFAULT true,
  	"show_account" boolean DEFAULT true,
  	"show_arabic" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL
  );
  
  CREATE TABLE "footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kicker" varchar DEFAULT 'Stay connected',
  	"heading" varchar DEFAULT 'LET’S TALK',
  	"heading_url" varchar DEFAULT '/contact',
  	"show_payments" boolean DEFAULT true,
  	"show_watermark" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "homepage_blocks_about" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"tone" "enum_homepage_blocks_about_tone" DEFAULT 'teal',
  	"animation" "enum_homepage_blocks_about_animation" DEFAULT 'fade-up',
  	"label" varchar DEFAULT 'About Zabeel Feed',
  	"heading" varchar DEFAULT 'STRONG FOUNDATIONS.',
  	"accent" varchar DEFAULT 'Brighter tomorrows',
  	"body" varchar,
  	"note" varchar,
  	"button_label" varchar,
  	"button_url" varchar,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage_blocks_highlights_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer NOT NULL,
  	"image_id" integer
  );
  
  CREATE TABLE "homepage_blocks_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"tone" "enum_homepage_blocks_highlights_tone" DEFAULT 'navy',
  	"animation" "enum_homepage_blocks_highlights_animation" DEFAULT 'fade-up',
  	"label" varchar DEFAULT 'Product highlights',
  	"accent" varchar DEFAULT 'Featured',
  	"heading" varchar DEFAULT 'FEEDS.',
  	"button_label" varchar,
  	"button_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage_blocks_clients_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer,
  	"url" varchar
  );
  
  CREATE TABLE "homepage_blocks_clients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"tone" "enum_homepage_blocks_clients_tone" DEFAULT 'white',
  	"animation" "enum_homepage_blocks_clients_animation" DEFAULT 'fade-up',
  	"label" varchar DEFAULT 'Our clients',
  	"accent" varchar DEFAULT 'Trusted across',
  	"heading" varchar DEFAULT 'THE GULF.',
  	"body" varchar,
  	"show_quote_link" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage_blocks_facility_slides" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"kicker" varchar,
  	"title" varchar,
  	"text" varchar
  );
  
  CREATE TABLE "homepage_blocks_facility" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"label" varchar DEFAULT 'The facility',
  	"accent" varchar DEFAULT 'Built For',
  	"heading" varchar DEFAULT 'WHAT’S NEXT.',
  	"autoplay_seconds" numeric DEFAULT 7,
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage_blocks_video" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"tone" "enum_homepage_blocks_video_tone" DEFAULT 'white',
  	"animation" "enum_homepage_blocks_video_animation" DEFAULT 'fade-up',
  	"label" varchar,
  	"heading" varchar,
  	"file_id" integer,
  	"youtube" varchar,
  	"poster_id" integer,
  	"autoplay" boolean DEFAULT false,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage_blocks_text_image" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"tone" "enum_homepage_blocks_text_image_tone" DEFAULT 'white',
  	"animation" "enum_homepage_blocks_text_image_animation" DEFAULT 'fade-up',
  	"label" varchar,
  	"accent" varchar,
  	"heading" varchar,
  	"body" varchar,
  	"button_label" varchar,
  	"button_url" varchar,
  	"image_id" integer,
  	"image_side" "enum_homepage_blocks_text_image_image_side" DEFAULT 'right',
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage_blocks_banner" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"image_id" integer NOT NULL,
  	"heading" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"button_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage_blocks_b2b" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"hidden" boolean,
  	"heading" varchar DEFAULT 'Buying for your business?',
  	"body" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "homepage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_media" "enum_homepage_hero_media" DEFAULT 'video',
  	"hero_video_id" integer,
  	"hero_video_mobile_id" integer,
  	"hero_image_id" integer,
  	"hero_image_mobile_id" integer,
  	"hero_line1" varchar DEFAULT 'NATURE PROVIDES.',
  	"hero_line2" varchar DEFAULT 'SCIENCE',
  	"hero_accent" varchar DEFAULT 'Perfects.',
  	"hero_subline" varchar DEFAULT 'Premium animal nutrition crafted with German-engineered precision and rooted in UAE heritage.',
  	"hero_button_label" varchar,
  	"hero_button_url" varchar,
  	"hero_align" "enum_homepage_hero_align" DEFAULT 'right',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "integrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"card_enabled" boolean,
  	"card_mode" "enum_integrations_card_mode" DEFAULT 'sandbox',
  	"card_outlet_ref" varchar,
  	"cod" boolean DEFAULT true,
  	"transfer" boolean DEFAULT true,
  	"transfer_details" varchar,
  	"delivery_fee" numeric DEFAULT 0,
  	"free_delivery_over" numeric,
  	"logistics_provider" "enum_integrations_logistics_provider" DEFAULT 'none',
  	"logistics_webhook_url" varchar,
  	"logistics_send_when" "enum_integrations_logistics_send_when" DEFAULT 'confirmed',
  	"crm_provider" "enum_integrations_crm_provider" DEFAULT 'none',
  	"crm_webhook_url" varchar,
  	"crm_sync_customers" boolean DEFAULT true,
  	"crm_sync_orders" boolean DEFAULT true,
  	"crm_sync_quotes" boolean DEFAULT true,
  	"sales_email" varchar,
  	"notify_webhook" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "orders_items" ADD CONSTRAINT "orders_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders_log" ADD CONSTRAINT "orders_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "orders" ADD CONSTRAINT "orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "quotes" ADD CONSTRAINT "quotes_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "quotes_texts" ADD CONSTRAINT "quotes_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."quotes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "customers_addresses" ADD CONSTRAINT "customers_addresses_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "customers_sessions" ADD CONSTRAINT "customers_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "customers_texts" ADD CONSTRAINT "customers_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_benefits" ADD CONSTRAINT "products_benefits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_legacy_images" ADD CONSTRAINT "products_legacy_images_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_variations" ADD CONSTRAINT "products_variations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_placements" ADD CONSTRAINT "products_placements_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_texts" ADD CONSTRAINT "products_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories_subcategories" ADD CONSTRAINT "categories_subcategories_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categories" ADD CONSTRAINT "categories_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_orders_fk" FOREIGN KEY ("orders_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_quotes_fk" FOREIGN KEY ("quotes_id") REFERENCES "public"."quotes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_customers_fk" FOREIGN KEY ("customers_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_discounts_fk" FOREIGN KEY ("discounts_id") REFERENCES "public"."discounts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_customers_fk" FOREIGN KEY ("customers_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_address" ADD CONSTRAINT "settings_address_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings_hours" ADD CONSTRAINT "settings_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "settings" ADD CONSTRAINT "settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "settings" ADD CONSTRAINT "settings_logo_light_id_media_id_fk" FOREIGN KEY ("logo_light_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "settings" ADD CONSTRAINT "settings_share_image_id_media_id_fk" FOREIGN KEY ("share_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "header_nav" ADD CONSTRAINT "header_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_about" ADD CONSTRAINT "homepage_blocks_about_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_about" ADD CONSTRAINT "homepage_blocks_about_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_highlights_items" ADD CONSTRAINT "homepage_blocks_highlights_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_highlights_items" ADD CONSTRAINT "homepage_blocks_highlights_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_highlights_items" ADD CONSTRAINT "homepage_blocks_highlights_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_highlights"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_highlights" ADD CONSTRAINT "homepage_blocks_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_clients_items" ADD CONSTRAINT "homepage_blocks_clients_items_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_clients_items" ADD CONSTRAINT "homepage_blocks_clients_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_clients" ADD CONSTRAINT "homepage_blocks_clients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_facility_slides" ADD CONSTRAINT "homepage_blocks_facility_slides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_facility_slides" ADD CONSTRAINT "homepage_blocks_facility_slides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage_blocks_facility"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_facility" ADD CONSTRAINT "homepage_blocks_facility_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_video" ADD CONSTRAINT "homepage_blocks_video_file_id_media_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_video" ADD CONSTRAINT "homepage_blocks_video_poster_id_media_id_fk" FOREIGN KEY ("poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_video" ADD CONSTRAINT "homepage_blocks_video_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_text_image" ADD CONSTRAINT "homepage_blocks_text_image_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_text_image" ADD CONSTRAINT "homepage_blocks_text_image_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_banner" ADD CONSTRAINT "homepage_blocks_banner_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage_blocks_banner" ADD CONSTRAINT "homepage_blocks_banner_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_blocks_b2b" ADD CONSTRAINT "homepage_blocks_b2b_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_hero_video_id_media_id_fk" FOREIGN KEY ("hero_video_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_hero_video_mobile_id_media_id_fk" FOREIGN KEY ("hero_video_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_hero_image_mobile_id_media_id_fk" FOREIGN KEY ("hero_image_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "orders_items_order_idx" ON "orders_items" USING btree ("_order");
  CREATE INDEX "orders_items_parent_id_idx" ON "orders_items" USING btree ("_parent_id");
  CREATE INDEX "orders_items_product_idx" ON "orders_items" USING btree ("product_id");
  CREATE INDEX "orders_log_order_idx" ON "orders_log" USING btree ("_order");
  CREATE INDEX "orders_log_parent_id_idx" ON "orders_log" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "orders_order_number_idx" ON "orders" USING btree ("order_number");
  CREATE INDEX "orders_customer_idx" ON "orders" USING btree ("customer_id");
  CREATE INDEX "orders_updated_at_idx" ON "orders" USING btree ("updated_at");
  CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at");
  CREATE INDEX "quotes_assigned_to_idx" ON "quotes" USING btree ("assigned_to_id");
  CREATE INDEX "quotes_updated_at_idx" ON "quotes" USING btree ("updated_at");
  CREATE INDEX "quotes_created_at_idx" ON "quotes" USING btree ("created_at");
  CREATE INDEX "quotes_texts_order_parent" ON "quotes_texts" USING btree ("order","parent_id");
  CREATE INDEX "customers_addresses_order_idx" ON "customers_addresses" USING btree ("_order");
  CREATE INDEX "customers_addresses_parent_id_idx" ON "customers_addresses" USING btree ("_parent_id");
  CREATE INDEX "customers_sessions_order_idx" ON "customers_sessions" USING btree ("_order");
  CREATE INDEX "customers_sessions_parent_id_idx" ON "customers_sessions" USING btree ("_parent_id");
  CREATE INDEX "customers_updated_at_idx" ON "customers" USING btree ("updated_at");
  CREATE INDEX "customers_created_at_idx" ON "customers" USING btree ("created_at");
  CREATE UNIQUE INDEX "customers_email_idx" ON "customers" USING btree ("email");
  CREATE INDEX "customers_texts_order_parent" ON "customers_texts" USING btree ("order","parent_id");
  CREATE INDEX "products_benefits_order_idx" ON "products_benefits" USING btree ("_order");
  CREATE INDEX "products_benefits_parent_id_idx" ON "products_benefits" USING btree ("_parent_id");
  CREATE INDEX "products_legacy_images_order_idx" ON "products_legacy_images" USING btree ("_order");
  CREATE INDEX "products_legacy_images_parent_id_idx" ON "products_legacy_images" USING btree ("_parent_id");
  CREATE INDEX "products_variations_order_idx" ON "products_variations" USING btree ("_order");
  CREATE INDEX "products_variations_parent_id_idx" ON "products_variations" USING btree ("_parent_id");
  CREATE INDEX "products_placements_order_idx" ON "products_placements" USING btree ("_order");
  CREATE INDEX "products_placements_parent_id_idx" ON "products_placements" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "products_slug_idx" ON "products" USING btree ("slug");
  CREATE INDEX "products_legacy_id_idx" ON "products" USING btree ("legacy_id");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE INDEX "products_texts_order_parent" ON "products_texts" USING btree ("order","parent_id");
  CREATE INDEX "products_rels_order_idx" ON "products_rels" USING btree ("order");
  CREATE INDEX "products_rels_parent_idx" ON "products_rels" USING btree ("parent_id");
  CREATE INDEX "products_rels_path_idx" ON "products_rels" USING btree ("path");
  CREATE INDEX "products_rels_media_id_idx" ON "products_rels" USING btree ("media_id");
  CREATE INDEX "categories_subcategories_order_idx" ON "categories_subcategories" USING btree ("_order");
  CREATE INDEX "categories_subcategories_parent_id_idx" ON "categories_subcategories" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE INDEX "categories_image_idx" ON "categories" USING btree ("image_id");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  CREATE UNIQUE INDEX "discounts_code_idx" ON "discounts" USING btree ("code");
  CREATE INDEX "discounts_updated_at_idx" ON "discounts" USING btree ("updated_at");
  CREATE INDEX "discounts_created_at_idx" ON "discounts" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_wide_sizes_wide_filename_idx" ON "media" USING btree ("sizes_wide_filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_orders_id_idx" ON "payload_locked_documents_rels" USING btree ("orders_id");
  CREATE INDEX "payload_locked_documents_rels_quotes_id_idx" ON "payload_locked_documents_rels" USING btree ("quotes_id");
  CREATE INDEX "payload_locked_documents_rels_customers_id_idx" ON "payload_locked_documents_rels" USING btree ("customers_id");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  CREATE INDEX "payload_locked_documents_rels_discounts_id_idx" ON "payload_locked_documents_rels" USING btree ("discounts_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_customers_id_idx" ON "payload_preferences_rels" USING btree ("customers_id");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "settings_address_order_idx" ON "settings_address" USING btree ("_order");
  CREATE INDEX "settings_address_parent_id_idx" ON "settings_address" USING btree ("_parent_id");
  CREATE INDEX "settings_hours_order_idx" ON "settings_hours" USING btree ("_order");
  CREATE INDEX "settings_hours_parent_id_idx" ON "settings_hours" USING btree ("_parent_id");
  CREATE INDEX "settings_logo_idx" ON "settings" USING btree ("logo_id");
  CREATE INDEX "settings_logo_light_idx" ON "settings" USING btree ("logo_light_id");
  CREATE INDEX "settings_share_image_idx" ON "settings" USING btree ("share_image_id");
  CREATE INDEX "header_nav_order_idx" ON "header_nav" USING btree ("_order");
  CREATE INDEX "header_nav_parent_id_idx" ON "header_nav" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "footer_columns_links" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "footer_columns" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_about_order_idx" ON "homepage_blocks_about" USING btree ("_order");
  CREATE INDEX "homepage_blocks_about_parent_id_idx" ON "homepage_blocks_about" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_about_path_idx" ON "homepage_blocks_about" USING btree ("_path");
  CREATE INDEX "homepage_blocks_about_image_idx" ON "homepage_blocks_about" USING btree ("image_id");
  CREATE INDEX "homepage_blocks_highlights_items_order_idx" ON "homepage_blocks_highlights_items" USING btree ("_order");
  CREATE INDEX "homepage_blocks_highlights_items_parent_id_idx" ON "homepage_blocks_highlights_items" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_highlights_items_product_idx" ON "homepage_blocks_highlights_items" USING btree ("product_id");
  CREATE INDEX "homepage_blocks_highlights_items_image_idx" ON "homepage_blocks_highlights_items" USING btree ("image_id");
  CREATE INDEX "homepage_blocks_highlights_order_idx" ON "homepage_blocks_highlights" USING btree ("_order");
  CREATE INDEX "homepage_blocks_highlights_parent_id_idx" ON "homepage_blocks_highlights" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_highlights_path_idx" ON "homepage_blocks_highlights" USING btree ("_path");
  CREATE INDEX "homepage_blocks_clients_items_order_idx" ON "homepage_blocks_clients_items" USING btree ("_order");
  CREATE INDEX "homepage_blocks_clients_items_parent_id_idx" ON "homepage_blocks_clients_items" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_clients_items_logo_idx" ON "homepage_blocks_clients_items" USING btree ("logo_id");
  CREATE INDEX "homepage_blocks_clients_order_idx" ON "homepage_blocks_clients" USING btree ("_order");
  CREATE INDEX "homepage_blocks_clients_parent_id_idx" ON "homepage_blocks_clients" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_clients_path_idx" ON "homepage_blocks_clients" USING btree ("_path");
  CREATE INDEX "homepage_blocks_facility_slides_order_idx" ON "homepage_blocks_facility_slides" USING btree ("_order");
  CREATE INDEX "homepage_blocks_facility_slides_parent_id_idx" ON "homepage_blocks_facility_slides" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_facility_slides_image_idx" ON "homepage_blocks_facility_slides" USING btree ("image_id");
  CREATE INDEX "homepage_blocks_facility_order_idx" ON "homepage_blocks_facility" USING btree ("_order");
  CREATE INDEX "homepage_blocks_facility_parent_id_idx" ON "homepage_blocks_facility" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_facility_path_idx" ON "homepage_blocks_facility" USING btree ("_path");
  CREATE INDEX "homepage_blocks_video_order_idx" ON "homepage_blocks_video" USING btree ("_order");
  CREATE INDEX "homepage_blocks_video_parent_id_idx" ON "homepage_blocks_video" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_video_path_idx" ON "homepage_blocks_video" USING btree ("_path");
  CREATE INDEX "homepage_blocks_video_file_idx" ON "homepage_blocks_video" USING btree ("file_id");
  CREATE INDEX "homepage_blocks_video_poster_idx" ON "homepage_blocks_video" USING btree ("poster_id");
  CREATE INDEX "homepage_blocks_text_image_order_idx" ON "homepage_blocks_text_image" USING btree ("_order");
  CREATE INDEX "homepage_blocks_text_image_parent_id_idx" ON "homepage_blocks_text_image" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_text_image_path_idx" ON "homepage_blocks_text_image" USING btree ("_path");
  CREATE INDEX "homepage_blocks_text_image_image_idx" ON "homepage_blocks_text_image" USING btree ("image_id");
  CREATE INDEX "homepage_blocks_banner_order_idx" ON "homepage_blocks_banner" USING btree ("_order");
  CREATE INDEX "homepage_blocks_banner_parent_id_idx" ON "homepage_blocks_banner" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_banner_path_idx" ON "homepage_blocks_banner" USING btree ("_path");
  CREATE INDEX "homepage_blocks_banner_image_idx" ON "homepage_blocks_banner" USING btree ("image_id");
  CREATE INDEX "homepage_blocks_b2b_order_idx" ON "homepage_blocks_b2b" USING btree ("_order");
  CREATE INDEX "homepage_blocks_b2b_parent_id_idx" ON "homepage_blocks_b2b" USING btree ("_parent_id");
  CREATE INDEX "homepage_blocks_b2b_path_idx" ON "homepage_blocks_b2b" USING btree ("_path");
  CREATE INDEX "homepage_hero_hero_video_idx" ON "homepage" USING btree ("hero_video_id");
  CREATE INDEX "homepage_hero_hero_video_mobile_idx" ON "homepage" USING btree ("hero_video_mobile_id");
  CREATE INDEX "homepage_hero_hero_image_idx" ON "homepage" USING btree ("hero_image_id");
  CREATE INDEX "homepage_hero_hero_image_mobile_idx" ON "homepage" USING btree ("hero_image_mobile_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "orders_items" CASCADE;
  DROP TABLE "orders_log" CASCADE;
  DROP TABLE "orders" CASCADE;
  DROP TABLE "quotes" CASCADE;
  DROP TABLE "quotes_texts" CASCADE;
  DROP TABLE "customers_addresses" CASCADE;
  DROP TABLE "customers_sessions" CASCADE;
  DROP TABLE "customers" CASCADE;
  DROP TABLE "customers_texts" CASCADE;
  DROP TABLE "products_benefits" CASCADE;
  DROP TABLE "products_legacy_images" CASCADE;
  DROP TABLE "products_variations" CASCADE;
  DROP TABLE "products_placements" CASCADE;
  DROP TABLE "products" CASCADE;
  DROP TABLE "products_texts" CASCADE;
  DROP TABLE "products_rels" CASCADE;
  DROP TABLE "categories_subcategories" CASCADE;
  DROP TABLE "categories" CASCADE;
  DROP TABLE "discounts" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "settings_address" CASCADE;
  DROP TABLE "settings_hours" CASCADE;
  DROP TABLE "settings" CASCADE;
  DROP TABLE "header_nav" CASCADE;
  DROP TABLE "header" CASCADE;
  DROP TABLE "footer_columns_links" CASCADE;
  DROP TABLE "footer_columns" CASCADE;
  DROP TABLE "footer" CASCADE;
  DROP TABLE "homepage_blocks_about" CASCADE;
  DROP TABLE "homepage_blocks_highlights_items" CASCADE;
  DROP TABLE "homepage_blocks_highlights" CASCADE;
  DROP TABLE "homepage_blocks_clients_items" CASCADE;
  DROP TABLE "homepage_blocks_clients" CASCADE;
  DROP TABLE "homepage_blocks_facility_slides" CASCADE;
  DROP TABLE "homepage_blocks_facility" CASCADE;
  DROP TABLE "homepage_blocks_video" CASCADE;
  DROP TABLE "homepage_blocks_text_image" CASCADE;
  DROP TABLE "homepage_blocks_banner" CASCADE;
  DROP TABLE "homepage_blocks_b2b" CASCADE;
  DROP TABLE "homepage" CASCADE;
  DROP TABLE "integrations" CASCADE;
  DROP TYPE "public"."enum_orders_payment_status";
  DROP TYPE "public"."enum_orders_fulfilment";
  DROP TYPE "public"."enum_orders_payment_method";
  DROP TYPE "public"."enum_quotes_status";
  DROP TYPE "public"."enum_customers_type";
  DROP TYPE "public"."enum_products_placements_category";
  DROP TYPE "public"."enum_products_status";
  DROP TYPE "public"."enum_discounts_type";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_settings_animations";
  DROP TYPE "public"."enum_settings_checkout";
  DROP TYPE "public"."enum_homepage_blocks_about_tone";
  DROP TYPE "public"."enum_homepage_blocks_about_animation";
  DROP TYPE "public"."enum_homepage_blocks_highlights_tone";
  DROP TYPE "public"."enum_homepage_blocks_highlights_animation";
  DROP TYPE "public"."enum_homepage_blocks_clients_tone";
  DROP TYPE "public"."enum_homepage_blocks_clients_animation";
  DROP TYPE "public"."enum_homepage_blocks_video_tone";
  DROP TYPE "public"."enum_homepage_blocks_video_animation";
  DROP TYPE "public"."enum_homepage_blocks_text_image_tone";
  DROP TYPE "public"."enum_homepage_blocks_text_image_animation";
  DROP TYPE "public"."enum_homepage_blocks_text_image_image_side";
  DROP TYPE "public"."enum_homepage_hero_media";
  DROP TYPE "public"."enum_homepage_hero_align";
  DROP TYPE "public"."enum_integrations_card_mode";
  DROP TYPE "public"."enum_integrations_logistics_provider";
  DROP TYPE "public"."enum_integrations_logistics_send_when";
  DROP TYPE "public"."enum_integrations_crm_provider";`)
}
