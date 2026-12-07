import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Content localization (pl, en).
 *
 * Localized fields move from their tables into `*_locales` tables, and localized blocks/arrays
 * (page hero + layout, header/footer navigation, form fields…) get a `_locale` column. Every
 * existing value is kept as the default locale (`pl`); English starts empty and falls back to
 * Polish until an editor translates it (or copies it with "Copy to locale").
 *
 * Generated from a schema diff of the config before/after enabling localization, plus the data
 * copy statements. `down` keeps only the Polish content.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
create type "public"."_locales" as enum ('pl', 'en');

create type "public"."enum__pages_v_published_locale" as enum ('pl', 'en');

create type "public"."enum__posts_v_published_locale" as enum ('pl', 'en');

create sequence "public"."_pages_v_locales_id_seq";

create sequence "public"."_posts_v_locales_id_seq";

create sequence "public"."categories_locales_id_seq";

create sequence "public"."footer_locales_id_seq";

create sequence "public"."footer_social_links_locales_id_seq";

create sequence "public"."forms_blocks_checkbox_locales_id_seq";

create sequence "public"."forms_blocks_country_locales_id_seq";

create sequence "public"."forms_blocks_email_locales_id_seq";

create sequence "public"."forms_blocks_message_locales_id_seq";

create sequence "public"."forms_blocks_number_locales_id_seq";

create sequence "public"."forms_blocks_select_locales_id_seq";

create sequence "public"."forms_blocks_select_options_locales_id_seq";

create sequence "public"."forms_blocks_state_locales_id_seq";

create sequence "public"."forms_blocks_text_locales_id_seq";

create sequence "public"."forms_blocks_textarea_locales_id_seq";

create sequence "public"."forms_emails_locales_id_seq";

create sequence "public"."forms_locales_id_seq";

create sequence "public"."header_locales_id_seq";

create sequence "public"."media_locales_id_seq";

create sequence "public"."pages_locales_id_seq";

create sequence "public"."posts_locales_id_seq";

create sequence "public"."search_locales_id_seq";

create sequence "public"."seasons_locales_id_seq";

alter table "public"."_pages_v" drop constraint if exists "_pages_v_version_hero_home_art_image_id_media_id_fk";

alter table "public"."_pages_v" drop constraint if exists "_pages_v_version_hero_media_id_media_id_fk";

alter table "public"."_pages_v" drop constraint if exists "_pages_v_version_hero_title_media_id_media_id_fk";

alter table "public"."_pages_v" drop constraint if exists "_pages_v_version_meta_image_id_media_id_fk";

alter table "public"."_posts_v" drop constraint if exists "_posts_v_version_meta_image_id_media_id_fk";

alter table "public"."pages" drop constraint if exists "pages_hero_home_art_image_id_media_id_fk";

alter table "public"."pages" drop constraint if exists "pages_hero_media_id_media_id_fk";

alter table "public"."pages" drop constraint if exists "pages_hero_title_media_id_media_id_fk";

alter table "public"."pages" drop constraint if exists "pages_meta_image_id_media_id_fk";

alter table "public"."posts" drop constraint if exists "posts_meta_image_id_media_id_fk";

alter table "public"."search" drop constraint if exists "search_meta_image_id_media_id_fk";

drop index if exists "public"."_pages_v_rels_categories_id_idx";

drop index if exists "public"."_pages_v_rels_pages_id_idx";

drop index if exists "public"."_pages_v_rels_posts_id_idx";

drop index if exists "public"."_pages_v_version_hero_home_art_version_hero_home_art_ima_idx";

drop index if exists "public"."_pages_v_version_hero_version_hero_media_idx";

drop index if exists "public"."_pages_v_version_hero_version_hero_title_media_idx";

drop index if exists "public"."_pages_v_version_meta_version_meta_image_idx";

drop index if exists "public"."_pages_v_version_version_slug_idx";

drop index if exists "public"."_posts_v_version_meta_version_meta_image_idx";

drop index if exists "public"."_posts_v_version_version_slug_idx";

drop index if exists "public"."footer_rels_pages_id_idx";

drop index if exists "public"."footer_rels_posts_id_idx";

drop index if exists "public"."header_rels_pages_id_idx";

drop index if exists "public"."header_rels_posts_id_idx";

drop index if exists "public"."pages_hero_hero_media_idx";

drop index if exists "public"."pages_hero_hero_title_media_idx";

drop index if exists "public"."pages_hero_home_art_hero_home_art_image_idx";

drop index if exists "public"."pages_meta_meta_image_idx";

drop index if exists "public"."pages_rels_categories_id_idx";

drop index if exists "public"."pages_rels_pages_id_idx";

drop index if exists "public"."pages_rels_posts_id_idx";

drop index if exists "public"."pages_slug_idx";

drop index if exists "public"."posts_meta_meta_image_idx";

drop index if exists "public"."posts_slug_idx";

drop index if exists "public"."search_meta_meta_image_idx";

drop index if exists "public"."search_slug_idx";

create table "public"."_pages_v_locales" (
    "version_title" character varying,
    "version_hero_type" enum__pages_v_version_hero_type default 'lowImpact'::enum__pages_v_version_hero_type,
    "version_hero_eyebrow" character varying,
    "version_hero_title_type" enum__pages_v_version_hero_title_type default 'text'::enum__pages_v_version_hero_title_type,
    "version_hero_home_title" character varying,
    "version_hero_title_media_id" integer,
    "version_hero_rich_text" jsonb,
    "version_hero_home_art_image_id" integer,
    "version_hero_media_id" integer,
    "version_meta_title" character varying,
    "version_meta_image_id" integer,
    "version_meta_description" character varying,
    "version_generate_slug" boolean default true,
    "version_slug" character varying,
    "id" integer not null default nextval('_pages_v_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."_posts_v_locales" (
    "version_title" character varying,
    "version_credit_note" character varying,
    "version_description" character varying,
    "version_lead" character varying,
    "version_content" jsonb,
    "version_meta_title" character varying,
    "version_meta_image_id" integer,
    "version_meta_description" character varying,
    "version_generate_slug" boolean default true,
    "version_slug" character varying,
    "id" integer not null default nextval('_posts_v_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."categories_locales" (
    "title" character varying not null,
    "id" integer not null default nextval('categories_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."footer_locales" (
    "logo_text" character varying,
    "logo_subtext" character varying,
    "description" character varying,
    "copyright" character varying,
    "credit_note" character varying,
    "id" integer not null default nextval('footer_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."footer_social_links_locales" (
    "label" character varying not null,
    "id" integer not null default nextval('footer_social_links_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_checkbox_locales" (
    "label" character varying,
    "id" integer not null default nextval('forms_blocks_checkbox_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_country_locales" (
    "label" character varying,
    "id" integer not null default nextval('forms_blocks_country_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_email_locales" (
    "label" character varying,
    "id" integer not null default nextval('forms_blocks_email_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_message_locales" (
    "message" jsonb,
    "id" integer not null default nextval('forms_blocks_message_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_number_locales" (
    "label" character varying,
    "id" integer not null default nextval('forms_blocks_number_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_select_locales" (
    "label" character varying,
    "default_value" character varying,
    "id" integer not null default nextval('forms_blocks_select_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_select_options_locales" (
    "label" character varying not null,
    "id" integer not null default nextval('forms_blocks_select_options_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_state_locales" (
    "label" character varying,
    "id" integer not null default nextval('forms_blocks_state_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_text_locales" (
    "label" character varying,
    "default_value" character varying,
    "id" integer not null default nextval('forms_blocks_text_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_blocks_textarea_locales" (
    "label" character varying,
    "default_value" character varying,
    "id" integer not null default nextval('forms_blocks_textarea_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_emails_locales" (
    "subject" character varying not null default 'You''ve received a new message.'::character varying,
    "message" jsonb,
    "id" integer not null default nextval('forms_emails_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" character varying not null
);

create table "public"."forms_locales" (
    "submit_button_label" character varying,
    "confirmation_message" jsonb,
    "id" integer not null default nextval('forms_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."header_locales" (
    "logo_text" character varying,
    "cta_enabled" boolean default true,
    "cta_link_type" enum_header_cta_link_type default 'reference'::enum_header_cta_link_type,
    "cta_link_new_tab" boolean,
    "cta_link_url" character varying,
    "cta_link_label" character varying not null,
    "cta_link_appearance" enum_header_cta_link_appearance default 'default'::enum_header_cta_link_appearance,
    "id" integer not null default nextval('header_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."media_locales" (
    "alt" character varying,
    "caption" jsonb,
    "id" integer not null default nextval('media_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."pages_locales" (
    "title" character varying,
    "hero_type" enum_pages_hero_type default 'lowImpact'::enum_pages_hero_type,
    "hero_eyebrow" character varying,
    "hero_title_type" enum_pages_hero_title_type default 'text'::enum_pages_hero_title_type,
    "hero_home_title" character varying,
    "hero_title_media_id" integer,
    "hero_rich_text" jsonb,
    "hero_home_art_image_id" integer,
    "hero_media_id" integer,
    "meta_title" character varying,
    "meta_image_id" integer,
    "meta_description" character varying,
    "generate_slug" boolean default true,
    "slug" character varying,
    "id" integer not null default nextval('pages_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."posts_locales" (
    "title" character varying,
    "credit_note" character varying,
    "description" character varying,
    "lead" character varying,
    "content" jsonb,
    "meta_title" character varying,
    "meta_image_id" integer,
    "meta_description" character varying,
    "generate_slug" boolean default true,
    "slug" character varying,
    "id" integer not null default nextval('posts_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."search_locales" (
    "title" character varying,
    "slug" character varying,
    "meta_title" character varying,
    "meta_description" character varying,
    "meta_image_id" integer,
    "id" integer not null default nextval('search_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."seasons_locales" (
    "title" character varying not null,
    "id" integer not null default nextval('seasons_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

alter table "public"."_pages_v" add column "published_locale" enum__pages_v_published_locale;

alter table "public"."_pages_v" add column "snapshot" boolean;

alter table "public"."_pages_v_blocks_archive" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_archive_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_content" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_content_columns" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_content_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_countdown" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_countdown_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_crew_list" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_crew_list_members" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_crew_list_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_cta" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_cta_links" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_cta_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_dashboard" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_dashboard_features" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_dashboard_map_places" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_dashboard_map_places_lines" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_dashboard_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_event_banner" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_event_banner_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_faq" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_faq_questions" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_faq_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_features" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_features_features" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_features_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_form_block" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_form_block_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_gallery" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_gallery_images" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_gallery_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_marquee" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_marquee_items" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_marquee_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_media_block" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_media_block_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_posts_archive" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_posts_archive_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_pricing" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_pricing_hotel_card_details" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_pricing_plans" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_pricing_rows" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_pricing_rows_checks" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_pricing_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_recommendations" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_recommendations_organizations" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_recommendations_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_schedule" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_schedule_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_social" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_social_links" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_blocks_social_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_rels" add column "locale" _locales;

alter table "public"."_pages_v_version_hero_home_art_tags" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_version_hero_links" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_version_hero_meta" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_version_hero_stats" add column "_locale" _locales not null default 'pl';

alter table "public"."_pages_v_version_hero_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."_posts_v" add column "published_locale" enum__posts_v_published_locale;

alter table "public"."_posts_v" add column "snapshot" boolean;

alter table "public"."categories_breadcrumbs" add column "_locale" _locales not null default 'pl';

alter table "public"."footer_columns" add column "_locale" _locales not null default 'pl';

alter table "public"."footer_columns_nav_items" add column "_locale" _locales not null default 'pl';

alter table "public"."footer_rels" add column "locale" _locales;

alter table "public"."header_nav_items" add column "_locale" _locales not null default 'pl';

alter table "public"."header_rels" add column "locale" _locales;

alter table "public"."pages_blocks_archive" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_archive_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_content" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_content_columns" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_content_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_countdown" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_countdown_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_crew_list" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_crew_list_members" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_crew_list_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_cta" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_cta_links" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_cta_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_dashboard" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_dashboard_features" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_dashboard_map_places" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_dashboard_map_places_lines" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_dashboard_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_event_banner" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_event_banner_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_faq" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_faq_questions" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_faq_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_features" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_features_features" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_features_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_form_block" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_form_block_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_gallery" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_gallery_images" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_gallery_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_marquee" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_marquee_items" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_marquee_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_media_block" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_media_block_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_posts_archive" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_posts_archive_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_pricing" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_pricing_hotel_card_details" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_pricing_plans" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_pricing_rows" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_pricing_rows_checks" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_pricing_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_recommendations" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_recommendations_organizations" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_recommendations_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_schedule" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_schedule_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_social" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_social_links" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_blocks_social_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_hero_home_art_tags" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_hero_links" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_hero_meta" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_hero_stats" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_hero_stickers" add column "_locale" _locales not null default 'pl';

alter table "public"."pages_rels" add column "locale" _locales;

alter table "public"."search_categories" add column "_locale" _locales not null default 'pl';

alter sequence "public"."_pages_v_locales_id_seq" owned by "public"."_pages_v_locales"."id";

alter sequence "public"."_posts_v_locales_id_seq" owned by "public"."_posts_v_locales"."id";

alter sequence "public"."categories_locales_id_seq" owned by "public"."categories_locales"."id";

alter sequence "public"."footer_locales_id_seq" owned by "public"."footer_locales"."id";

alter sequence "public"."footer_social_links_locales_id_seq" owned by "public"."footer_social_links_locales"."id";

alter sequence "public"."forms_blocks_checkbox_locales_id_seq" owned by "public"."forms_blocks_checkbox_locales"."id";

alter sequence "public"."forms_blocks_country_locales_id_seq" owned by "public"."forms_blocks_country_locales"."id";

alter sequence "public"."forms_blocks_email_locales_id_seq" owned by "public"."forms_blocks_email_locales"."id";

alter sequence "public"."forms_blocks_message_locales_id_seq" owned by "public"."forms_blocks_message_locales"."id";

alter sequence "public"."forms_blocks_number_locales_id_seq" owned by "public"."forms_blocks_number_locales"."id";

alter sequence "public"."forms_blocks_select_locales_id_seq" owned by "public"."forms_blocks_select_locales"."id";

alter sequence "public"."forms_blocks_select_options_locales_id_seq" owned by "public"."forms_blocks_select_options_locales"."id";

alter sequence "public"."forms_blocks_state_locales_id_seq" owned by "public"."forms_blocks_state_locales"."id";

alter sequence "public"."forms_blocks_text_locales_id_seq" owned by "public"."forms_blocks_text_locales"."id";

alter sequence "public"."forms_blocks_textarea_locales_id_seq" owned by "public"."forms_blocks_textarea_locales"."id";

alter sequence "public"."forms_emails_locales_id_seq" owned by "public"."forms_emails_locales"."id";

alter sequence "public"."forms_locales_id_seq" owned by "public"."forms_locales"."id";

alter sequence "public"."header_locales_id_seq" owned by "public"."header_locales"."id";

alter sequence "public"."media_locales_id_seq" owned by "public"."media_locales"."id";

alter sequence "public"."pages_locales_id_seq" owned by "public"."pages_locales"."id";

alter sequence "public"."posts_locales_id_seq" owned by "public"."posts_locales"."id";

alter sequence "public"."search_locales_id_seq" owned by "public"."search_locales"."id";

alter sequence "public"."seasons_locales_id_seq" owned by "public"."seasons_locales"."id";

insert into "public"."_pages_v_locales" ("version_title", "version_hero_type", "version_hero_eyebrow", "version_hero_title_type", "version_hero_home_title", "version_hero_title_media_id", "version_hero_rich_text", "version_hero_home_art_image_id", "version_hero_media_id", "version_meta_title", "version_meta_image_id", "version_meta_description", "version_generate_slug", "version_slug", "_locale", "_parent_id")
  select "version_title", "version_hero_type", "version_hero_eyebrow", "version_hero_title_type", "version_hero_home_title", "version_hero_title_media_id", "version_hero_rich_text", "version_hero_home_art_image_id", "version_hero_media_id", "version_meta_title", "version_meta_image_id", "version_meta_description", "version_generate_slug", "version_slug", 'pl', "id" from "public"."_pages_v";

insert into "public"."_posts_v_locales" ("version_title", "version_credit_note", "version_description", "version_lead", "version_content", "version_meta_title", "version_meta_image_id", "version_meta_description", "version_generate_slug", "version_slug", "_locale", "_parent_id")
  select "version_title", "version_credit_note", "version_description", "version_lead", "version_content", "version_meta_title", "version_meta_image_id", "version_meta_description", "version_generate_slug", "version_slug", 'pl', "id" from "public"."_posts_v";

insert into "public"."categories_locales" ("title", "_locale", "_parent_id")
  select "title", 'pl', "id" from "public"."categories";

insert into "public"."footer_locales" ("logo_text", "logo_subtext", "description", "copyright", "credit_note", "_locale", "_parent_id")
  select "logo_text", "logo_subtext", "description", "copyright", "credit_note", 'pl', "id" from "public"."footer";

insert into "public"."footer_social_links_locales" ("label", "_locale", "_parent_id")
  select "label", 'pl', "id" from "public"."footer_social_links";

insert into "public"."forms_blocks_checkbox_locales" ("label", "_locale", "_parent_id")
  select "label", 'pl', "id" from "public"."forms_blocks_checkbox";

insert into "public"."forms_blocks_country_locales" ("label", "_locale", "_parent_id")
  select "label", 'pl', "id" from "public"."forms_blocks_country";

insert into "public"."forms_blocks_email_locales" ("label", "_locale", "_parent_id")
  select "label", 'pl', "id" from "public"."forms_blocks_email";

insert into "public"."forms_blocks_message_locales" ("message", "_locale", "_parent_id")
  select "message", 'pl', "id" from "public"."forms_blocks_message";

insert into "public"."forms_blocks_number_locales" ("label", "_locale", "_parent_id")
  select "label", 'pl', "id" from "public"."forms_blocks_number";

insert into "public"."forms_blocks_select_locales" ("label", "default_value", "_locale", "_parent_id")
  select "label", "default_value", 'pl', "id" from "public"."forms_blocks_select";

insert into "public"."forms_blocks_select_options_locales" ("label", "_locale", "_parent_id")
  select "label", 'pl', "id" from "public"."forms_blocks_select_options";

insert into "public"."forms_blocks_state_locales" ("label", "_locale", "_parent_id")
  select "label", 'pl', "id" from "public"."forms_blocks_state";

insert into "public"."forms_blocks_text_locales" ("label", "default_value", "_locale", "_parent_id")
  select "label", "default_value", 'pl', "id" from "public"."forms_blocks_text";

insert into "public"."forms_blocks_textarea_locales" ("label", "default_value", "_locale", "_parent_id")
  select "label", "default_value", 'pl', "id" from "public"."forms_blocks_textarea";

insert into "public"."forms_emails_locales" ("subject", "message", "_locale", "_parent_id")
  select "subject", "message", 'pl', "id" from "public"."forms_emails";

insert into "public"."forms_locales" ("submit_button_label", "confirmation_message", "_locale", "_parent_id")
  select "submit_button_label", "confirmation_message", 'pl', "id" from "public"."forms";

insert into "public"."header_locales" ("logo_text", "cta_enabled", "cta_link_type", "cta_link_new_tab", "cta_link_url", "cta_link_label", "cta_link_appearance", "_locale", "_parent_id")
  select "logo_text", "cta_enabled", "cta_link_type", "cta_link_new_tab", "cta_link_url", "cta_link_label", "cta_link_appearance", 'pl', "id" from "public"."header";

insert into "public"."media_locales" ("alt", "caption", "_locale", "_parent_id")
  select "alt", "caption", 'pl', "id" from "public"."media";

insert into "public"."pages_locales" ("title", "hero_type", "hero_eyebrow", "hero_title_type", "hero_home_title", "hero_title_media_id", "hero_rich_text", "hero_home_art_image_id", "hero_media_id", "meta_title", "meta_image_id", "meta_description", "generate_slug", "slug", "_locale", "_parent_id")
  select "title", "hero_type", "hero_eyebrow", "hero_title_type", "hero_home_title", "hero_title_media_id", "hero_rich_text", "hero_home_art_image_id", "hero_media_id", "meta_title", "meta_image_id", "meta_description", "generate_slug", "slug", 'pl', "id" from "public"."pages";

insert into "public"."posts_locales" ("title", "credit_note", "description", "lead", "content", "meta_title", "meta_image_id", "meta_description", "generate_slug", "slug", "_locale", "_parent_id")
  select "title", "credit_note", "description", "lead", "content", "meta_title", "meta_image_id", "meta_description", "generate_slug", "slug", 'pl', "id" from "public"."posts";

insert into "public"."search_locales" ("title", "slug", "meta_title", "meta_description", "meta_image_id", "_locale", "_parent_id")
  select "title", "slug", "meta_title", "meta_description", "meta_image_id", 'pl', "id" from "public"."search";

insert into "public"."seasons_locales" ("title", "_locale", "_parent_id")
  select "title", 'pl', "id" from "public"."seasons";

update "public"."_pages_v_rels" set "locale" = 'pl' where TRUE;

update "public"."footer_rels" set "locale" = 'pl' where "path" LIKE 'columns.%';

update "public"."header_rels" set "locale" = 'pl' where TRUE;

update "public"."pages_rels" set "locale" = 'pl' where TRUE;

CREATE INDEX _pages_v_blocks_archive_locale_idx ON public._pages_v_blocks_archive USING btree (_locale);

CREATE INDEX _pages_v_blocks_archive_stickers_locale_idx ON public._pages_v_blocks_archive_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_content_columns_locale_idx ON public._pages_v_blocks_content_columns USING btree (_locale);

CREATE INDEX _pages_v_blocks_content_locale_idx ON public._pages_v_blocks_content USING btree (_locale);

CREATE INDEX _pages_v_blocks_content_stickers_locale_idx ON public._pages_v_blocks_content_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_countdown_locale_idx ON public._pages_v_blocks_countdown USING btree (_locale);

CREATE INDEX _pages_v_blocks_countdown_stickers_locale_idx ON public._pages_v_blocks_countdown_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_crew_list_locale_idx ON public._pages_v_blocks_crew_list USING btree (_locale);

CREATE INDEX _pages_v_blocks_crew_list_members_locale_idx ON public._pages_v_blocks_crew_list_members USING btree (_locale);

CREATE INDEX _pages_v_blocks_crew_list_stickers_locale_idx ON public._pages_v_blocks_crew_list_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_cta_links_locale_idx ON public._pages_v_blocks_cta_links USING btree (_locale);

CREATE INDEX _pages_v_blocks_cta_locale_idx ON public._pages_v_blocks_cta USING btree (_locale);

CREATE INDEX _pages_v_blocks_cta_stickers_locale_idx ON public._pages_v_blocks_cta_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_dashboard_features_locale_idx ON public._pages_v_blocks_dashboard_features USING btree (_locale);

CREATE INDEX _pages_v_blocks_dashboard_locale_idx ON public._pages_v_blocks_dashboard USING btree (_locale);

CREATE INDEX _pages_v_blocks_dashboard_map_places_lines_locale_idx ON public._pages_v_blocks_dashboard_map_places_lines USING btree (_locale);

CREATE INDEX _pages_v_blocks_dashboard_map_places_locale_idx ON public._pages_v_blocks_dashboard_map_places USING btree (_locale);

CREATE INDEX _pages_v_blocks_dashboard_stickers_locale_idx ON public._pages_v_blocks_dashboard_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_event_banner_locale_idx ON public._pages_v_blocks_event_banner USING btree (_locale);

CREATE INDEX _pages_v_blocks_event_banner_stickers_locale_idx ON public._pages_v_blocks_event_banner_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_faq_locale_idx ON public._pages_v_blocks_faq USING btree (_locale);

CREATE INDEX _pages_v_blocks_faq_questions_locale_idx ON public._pages_v_blocks_faq_questions USING btree (_locale);

CREATE INDEX _pages_v_blocks_faq_stickers_locale_idx ON public._pages_v_blocks_faq_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_features_features_locale_idx ON public._pages_v_blocks_features_features USING btree (_locale);

CREATE INDEX _pages_v_blocks_features_locale_idx ON public._pages_v_blocks_features USING btree (_locale);

CREATE INDEX _pages_v_blocks_features_stickers_locale_idx ON public._pages_v_blocks_features_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_form_block_locale_idx ON public._pages_v_blocks_form_block USING btree (_locale);

CREATE INDEX _pages_v_blocks_form_block_stickers_locale_idx ON public._pages_v_blocks_form_block_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_gallery_images_locale_idx ON public._pages_v_blocks_gallery_images USING btree (_locale);

CREATE INDEX _pages_v_blocks_gallery_locale_idx ON public._pages_v_blocks_gallery USING btree (_locale);

CREATE INDEX _pages_v_blocks_gallery_stickers_locale_idx ON public._pages_v_blocks_gallery_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_marquee_items_locale_idx ON public._pages_v_blocks_marquee_items USING btree (_locale);

CREATE INDEX _pages_v_blocks_marquee_locale_idx ON public._pages_v_blocks_marquee USING btree (_locale);

CREATE INDEX _pages_v_blocks_marquee_stickers_locale_idx ON public._pages_v_blocks_marquee_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_media_block_locale_idx ON public._pages_v_blocks_media_block USING btree (_locale);

CREATE INDEX _pages_v_blocks_media_block_stickers_locale_idx ON public._pages_v_blocks_media_block_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_posts_archive_locale_idx ON public._pages_v_blocks_posts_archive USING btree (_locale);

CREATE INDEX _pages_v_blocks_posts_archive_stickers_locale_idx ON public._pages_v_blocks_posts_archive_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_pricing_hotel_card_details_locale_idx ON public._pages_v_blocks_pricing_hotel_card_details USING btree (_locale);

CREATE INDEX _pages_v_blocks_pricing_locale_idx ON public._pages_v_blocks_pricing USING btree (_locale);

CREATE INDEX _pages_v_blocks_pricing_plans_locale_idx ON public._pages_v_blocks_pricing_plans USING btree (_locale);

CREATE INDEX _pages_v_blocks_pricing_rows_checks_locale_idx ON public._pages_v_blocks_pricing_rows_checks USING btree (_locale);

CREATE INDEX _pages_v_blocks_pricing_rows_locale_idx ON public._pages_v_blocks_pricing_rows USING btree (_locale);

CREATE INDEX _pages_v_blocks_pricing_stickers_locale_idx ON public._pages_v_blocks_pricing_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_recommendations_locale_idx ON public._pages_v_blocks_recommendations USING btree (_locale);

CREATE INDEX _pages_v_blocks_recommendations_organizations_locale_idx ON public._pages_v_blocks_recommendations_organizations USING btree (_locale);

CREATE INDEX _pages_v_blocks_recommendations_stickers_locale_idx ON public._pages_v_blocks_recommendations_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_schedule_locale_idx ON public._pages_v_blocks_schedule USING btree (_locale);

CREATE INDEX _pages_v_blocks_schedule_stickers_locale_idx ON public._pages_v_blocks_schedule_stickers USING btree (_locale);

CREATE INDEX _pages_v_blocks_social_links_locale_idx ON public._pages_v_blocks_social_links USING btree (_locale);

CREATE INDEX _pages_v_blocks_social_locale_idx ON public._pages_v_blocks_social USING btree (_locale);

CREATE INDEX _pages_v_blocks_social_stickers_locale_idx ON public._pages_v_blocks_social_stickers USING btree (_locale);

CREATE UNIQUE INDEX _pages_v_locales_locale_parent_id_unique ON public._pages_v_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX _pages_v_locales_pkey ON public._pages_v_locales USING btree (id);

CREATE INDEX _pages_v_published_locale_idx ON public._pages_v USING btree (published_locale);

CREATE INDEX _pages_v_rels_locale_idx ON public._pages_v_rels USING btree (locale);

CREATE INDEX _pages_v_snapshot_idx ON public._pages_v USING btree (snapshot);

CREATE INDEX _pages_v_version_hero_home_art_tags_locale_idx ON public._pages_v_version_hero_home_art_tags USING btree (_locale);

CREATE INDEX _pages_v_version_hero_links_locale_idx ON public._pages_v_version_hero_links USING btree (_locale);

CREATE INDEX _pages_v_version_hero_meta_locale_idx ON public._pages_v_version_hero_meta USING btree (_locale);

CREATE INDEX _pages_v_version_hero_stats_locale_idx ON public._pages_v_version_hero_stats USING btree (_locale);

CREATE INDEX _pages_v_version_hero_stickers_locale_idx ON public._pages_v_version_hero_stickers USING btree (_locale);

CREATE UNIQUE INDEX _posts_v_locales_locale_parent_id_unique ON public._posts_v_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX _posts_v_locales_pkey ON public._posts_v_locales USING btree (id);

CREATE INDEX _posts_v_published_locale_idx ON public._posts_v USING btree (published_locale);

CREATE INDEX _posts_v_snapshot_idx ON public._posts_v USING btree (snapshot);

CREATE INDEX categories_breadcrumbs_locale_idx ON public.categories_breadcrumbs USING btree (_locale);

CREATE UNIQUE INDEX categories_locales_locale_parent_id_unique ON public.categories_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX categories_locales_pkey ON public.categories_locales USING btree (id);

CREATE INDEX footer_columns_locale_idx ON public.footer_columns USING btree (_locale);

CREATE INDEX footer_columns_nav_items_locale_idx ON public.footer_columns_nav_items USING btree (_locale);

CREATE UNIQUE INDEX footer_locales_locale_parent_id_unique ON public.footer_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX footer_locales_pkey ON public.footer_locales USING btree (id);

CREATE INDEX footer_rels_locale_idx ON public.footer_rels USING btree (locale);

CREATE UNIQUE INDEX footer_social_links_locales_locale_parent_id_unique ON public.footer_social_links_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX footer_social_links_locales_pkey ON public.footer_social_links_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_checkbox_locales_locale_parent_id_unique ON public.forms_blocks_checkbox_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_checkbox_locales_pkey ON public.forms_blocks_checkbox_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_country_locales_locale_parent_id_unique ON public.forms_blocks_country_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_country_locales_pkey ON public.forms_blocks_country_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_email_locales_locale_parent_id_unique ON public.forms_blocks_email_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_email_locales_pkey ON public.forms_blocks_email_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_message_locales_locale_parent_id_unique ON public.forms_blocks_message_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_message_locales_pkey ON public.forms_blocks_message_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_number_locales_locale_parent_id_unique ON public.forms_blocks_number_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_number_locales_pkey ON public.forms_blocks_number_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_select_locales_locale_parent_id_unique ON public.forms_blocks_select_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_select_locales_pkey ON public.forms_blocks_select_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_select_options_locales_locale_parent_id_unique ON public.forms_blocks_select_options_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_select_options_locales_pkey ON public.forms_blocks_select_options_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_state_locales_locale_parent_id_unique ON public.forms_blocks_state_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_state_locales_pkey ON public.forms_blocks_state_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_text_locales_locale_parent_id_unique ON public.forms_blocks_text_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_text_locales_pkey ON public.forms_blocks_text_locales USING btree (id);

CREATE UNIQUE INDEX forms_blocks_textarea_locales_locale_parent_id_unique ON public.forms_blocks_textarea_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_blocks_textarea_locales_pkey ON public.forms_blocks_textarea_locales USING btree (id);

CREATE UNIQUE INDEX forms_emails_locales_locale_parent_id_unique ON public.forms_emails_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_emails_locales_pkey ON public.forms_emails_locales USING btree (id);

CREATE UNIQUE INDEX forms_locales_locale_parent_id_unique ON public.forms_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX forms_locales_pkey ON public.forms_locales USING btree (id);

CREATE UNIQUE INDEX header_locales_locale_parent_id_unique ON public.header_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX header_locales_pkey ON public.header_locales USING btree (id);

CREATE INDEX header_nav_items_locale_idx ON public.header_nav_items USING btree (_locale);

CREATE INDEX header_rels_locale_idx ON public.header_rels USING btree (locale);

CREATE UNIQUE INDEX media_locales_locale_parent_id_unique ON public.media_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX media_locales_pkey ON public.media_locales USING btree (id);

CREATE INDEX pages_blocks_archive_locale_idx ON public.pages_blocks_archive USING btree (_locale);

CREATE INDEX pages_blocks_archive_stickers_locale_idx ON public.pages_blocks_archive_stickers USING btree (_locale);

CREATE INDEX pages_blocks_content_columns_locale_idx ON public.pages_blocks_content_columns USING btree (_locale);

CREATE INDEX pages_blocks_content_locale_idx ON public.pages_blocks_content USING btree (_locale);

CREATE INDEX pages_blocks_content_stickers_locale_idx ON public.pages_blocks_content_stickers USING btree (_locale);

CREATE INDEX pages_blocks_countdown_locale_idx ON public.pages_blocks_countdown USING btree (_locale);

CREATE INDEX pages_blocks_countdown_stickers_locale_idx ON public.pages_blocks_countdown_stickers USING btree (_locale);

CREATE INDEX pages_blocks_crew_list_locale_idx ON public.pages_blocks_crew_list USING btree (_locale);

CREATE INDEX pages_blocks_crew_list_members_locale_idx ON public.pages_blocks_crew_list_members USING btree (_locale);

CREATE INDEX pages_blocks_crew_list_stickers_locale_idx ON public.pages_blocks_crew_list_stickers USING btree (_locale);

CREATE INDEX pages_blocks_cta_links_locale_idx ON public.pages_blocks_cta_links USING btree (_locale);

CREATE INDEX pages_blocks_cta_locale_idx ON public.pages_blocks_cta USING btree (_locale);

CREATE INDEX pages_blocks_cta_stickers_locale_idx ON public.pages_blocks_cta_stickers USING btree (_locale);

CREATE INDEX pages_blocks_dashboard_features_locale_idx ON public.pages_blocks_dashboard_features USING btree (_locale);

CREATE INDEX pages_blocks_dashboard_locale_idx ON public.pages_blocks_dashboard USING btree (_locale);

CREATE INDEX pages_blocks_dashboard_map_places_lines_locale_idx ON public.pages_blocks_dashboard_map_places_lines USING btree (_locale);

CREATE INDEX pages_blocks_dashboard_map_places_locale_idx ON public.pages_blocks_dashboard_map_places USING btree (_locale);

CREATE INDEX pages_blocks_dashboard_stickers_locale_idx ON public.pages_blocks_dashboard_stickers USING btree (_locale);

CREATE INDEX pages_blocks_event_banner_locale_idx ON public.pages_blocks_event_banner USING btree (_locale);

CREATE INDEX pages_blocks_event_banner_stickers_locale_idx ON public.pages_blocks_event_banner_stickers USING btree (_locale);

CREATE INDEX pages_blocks_faq_locale_idx ON public.pages_blocks_faq USING btree (_locale);

CREATE INDEX pages_blocks_faq_questions_locale_idx ON public.pages_blocks_faq_questions USING btree (_locale);

CREATE INDEX pages_blocks_faq_stickers_locale_idx ON public.pages_blocks_faq_stickers USING btree (_locale);

CREATE INDEX pages_blocks_features_features_locale_idx ON public.pages_blocks_features_features USING btree (_locale);

CREATE INDEX pages_blocks_features_locale_idx ON public.pages_blocks_features USING btree (_locale);

CREATE INDEX pages_blocks_features_stickers_locale_idx ON public.pages_blocks_features_stickers USING btree (_locale);

CREATE INDEX pages_blocks_form_block_locale_idx ON public.pages_blocks_form_block USING btree (_locale);

CREATE INDEX pages_blocks_form_block_stickers_locale_idx ON public.pages_blocks_form_block_stickers USING btree (_locale);

CREATE INDEX pages_blocks_gallery_images_locale_idx ON public.pages_blocks_gallery_images USING btree (_locale);

CREATE INDEX pages_blocks_gallery_locale_idx ON public.pages_blocks_gallery USING btree (_locale);

CREATE INDEX pages_blocks_gallery_stickers_locale_idx ON public.pages_blocks_gallery_stickers USING btree (_locale);

CREATE INDEX pages_blocks_marquee_items_locale_idx ON public.pages_blocks_marquee_items USING btree (_locale);

CREATE INDEX pages_blocks_marquee_locale_idx ON public.pages_blocks_marquee USING btree (_locale);

CREATE INDEX pages_blocks_marquee_stickers_locale_idx ON public.pages_blocks_marquee_stickers USING btree (_locale);

CREATE INDEX pages_blocks_media_block_locale_idx ON public.pages_blocks_media_block USING btree (_locale);

CREATE INDEX pages_blocks_media_block_stickers_locale_idx ON public.pages_blocks_media_block_stickers USING btree (_locale);

CREATE INDEX pages_blocks_posts_archive_locale_idx ON public.pages_blocks_posts_archive USING btree (_locale);

CREATE INDEX pages_blocks_posts_archive_stickers_locale_idx ON public.pages_blocks_posts_archive_stickers USING btree (_locale);

CREATE INDEX pages_blocks_pricing_hotel_card_details_locale_idx ON public.pages_blocks_pricing_hotel_card_details USING btree (_locale);

CREATE INDEX pages_blocks_pricing_locale_idx ON public.pages_blocks_pricing USING btree (_locale);

CREATE INDEX pages_blocks_pricing_plans_locale_idx ON public.pages_blocks_pricing_plans USING btree (_locale);

CREATE INDEX pages_blocks_pricing_rows_checks_locale_idx ON public.pages_blocks_pricing_rows_checks USING btree (_locale);

CREATE INDEX pages_blocks_pricing_rows_locale_idx ON public.pages_blocks_pricing_rows USING btree (_locale);

CREATE INDEX pages_blocks_pricing_stickers_locale_idx ON public.pages_blocks_pricing_stickers USING btree (_locale);

CREATE INDEX pages_blocks_recommendations_locale_idx ON public.pages_blocks_recommendations USING btree (_locale);

CREATE INDEX pages_blocks_recommendations_organizations_locale_idx ON public.pages_blocks_recommendations_organizations USING btree (_locale);

CREATE INDEX pages_blocks_recommendations_stickers_locale_idx ON public.pages_blocks_recommendations_stickers USING btree (_locale);

CREATE INDEX pages_blocks_schedule_locale_idx ON public.pages_blocks_schedule USING btree (_locale);

CREATE INDEX pages_blocks_schedule_stickers_locale_idx ON public.pages_blocks_schedule_stickers USING btree (_locale);

CREATE INDEX pages_blocks_social_links_locale_idx ON public.pages_blocks_social_links USING btree (_locale);

CREATE INDEX pages_blocks_social_locale_idx ON public.pages_blocks_social USING btree (_locale);

CREATE INDEX pages_blocks_social_stickers_locale_idx ON public.pages_blocks_social_stickers USING btree (_locale);

CREATE INDEX pages_hero_home_art_tags_locale_idx ON public.pages_hero_home_art_tags USING btree (_locale);

CREATE INDEX pages_hero_links_locale_idx ON public.pages_hero_links USING btree (_locale);

CREATE INDEX pages_hero_meta_locale_idx ON public.pages_hero_meta USING btree (_locale);

CREATE INDEX pages_hero_stats_locale_idx ON public.pages_hero_stats USING btree (_locale);

CREATE INDEX pages_hero_stickers_locale_idx ON public.pages_hero_stickers USING btree (_locale);

CREATE UNIQUE INDEX pages_locales_locale_parent_id_unique ON public.pages_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX pages_locales_pkey ON public.pages_locales USING btree (id);

CREATE INDEX pages_rels_locale_idx ON public.pages_rels USING btree (locale);

CREATE UNIQUE INDEX posts_locales_locale_parent_id_unique ON public.posts_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX posts_locales_pkey ON public.posts_locales USING btree (id);

CREATE INDEX search_categories_locale_idx ON public.search_categories USING btree (_locale);

CREATE UNIQUE INDEX search_locales_locale_parent_id_unique ON public.search_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX search_locales_pkey ON public.search_locales USING btree (id);

CREATE UNIQUE INDEX seasons_locales_locale_parent_id_unique ON public.seasons_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX seasons_locales_pkey ON public.seasons_locales USING btree (id);

CREATE INDEX _pages_v_rels_categories_id_idx ON public._pages_v_rels USING btree (categories_id, locale);

CREATE INDEX _pages_v_rels_pages_id_idx ON public._pages_v_rels USING btree (pages_id, locale);

CREATE INDEX _pages_v_rels_posts_id_idx ON public._pages_v_rels USING btree (posts_id, locale);

CREATE INDEX _pages_v_version_hero_home_art_version_hero_home_art_ima_idx ON public._pages_v_locales USING btree (version_hero_home_art_image_id);

CREATE INDEX _pages_v_version_hero_version_hero_media_idx ON public._pages_v_locales USING btree (version_hero_media_id);

CREATE INDEX _pages_v_version_hero_version_hero_title_media_idx ON public._pages_v_locales USING btree (version_hero_title_media_id);

CREATE INDEX _pages_v_version_meta_version_meta_image_idx ON public._pages_v_locales USING btree (version_meta_image_id);

CREATE INDEX _pages_v_version_version_slug_idx ON public._pages_v_locales USING btree (version_slug, _locale);

CREATE INDEX _posts_v_version_meta_version_meta_image_idx ON public._posts_v_locales USING btree (version_meta_image_id);

CREATE INDEX _posts_v_version_version_slug_idx ON public._posts_v_locales USING btree (version_slug, _locale);

CREATE INDEX footer_rels_pages_id_idx ON public.footer_rels USING btree (pages_id, locale);

CREATE INDEX footer_rels_posts_id_idx ON public.footer_rels USING btree (posts_id, locale);

CREATE INDEX header_rels_pages_id_idx ON public.header_rels USING btree (pages_id, locale);

CREATE INDEX header_rels_posts_id_idx ON public.header_rels USING btree (posts_id, locale);

CREATE INDEX pages_hero_hero_media_idx ON public.pages_locales USING btree (hero_media_id);

CREATE INDEX pages_hero_hero_title_media_idx ON public.pages_locales USING btree (hero_title_media_id);

CREATE INDEX pages_hero_home_art_hero_home_art_image_idx ON public.pages_locales USING btree (hero_home_art_image_id);

CREATE INDEX pages_meta_meta_image_idx ON public.pages_locales USING btree (meta_image_id);

CREATE INDEX pages_rels_categories_id_idx ON public.pages_rels USING btree (categories_id, locale);

CREATE INDEX pages_rels_pages_id_idx ON public.pages_rels USING btree (pages_id, locale);

CREATE INDEX pages_rels_posts_id_idx ON public.pages_rels USING btree (posts_id, locale);

CREATE UNIQUE INDEX pages_slug_idx ON public.pages_locales USING btree (slug, _locale);

CREATE INDEX posts_meta_meta_image_idx ON public.posts_locales USING btree (meta_image_id);

CREATE UNIQUE INDEX posts_slug_idx ON public.posts_locales USING btree (slug, _locale);

CREATE INDEX search_meta_meta_image_idx ON public.search_locales USING btree (meta_image_id);

CREATE INDEX search_slug_idx ON public.search_locales USING btree (slug, _locale);

alter table "public"."_pages_v_locales" add constraint "_pages_v_locales_pkey" PRIMARY KEY using index "_pages_v_locales_pkey";

alter table "public"."_posts_v_locales" add constraint "_posts_v_locales_pkey" PRIMARY KEY using index "_posts_v_locales_pkey";

alter table "public"."categories_locales" add constraint "categories_locales_pkey" PRIMARY KEY using index "categories_locales_pkey";

alter table "public"."footer_locales" add constraint "footer_locales_pkey" PRIMARY KEY using index "footer_locales_pkey";

alter table "public"."footer_social_links_locales" add constraint "footer_social_links_locales_pkey" PRIMARY KEY using index "footer_social_links_locales_pkey";

alter table "public"."forms_blocks_checkbox_locales" add constraint "forms_blocks_checkbox_locales_pkey" PRIMARY KEY using index "forms_blocks_checkbox_locales_pkey";

alter table "public"."forms_blocks_country_locales" add constraint "forms_blocks_country_locales_pkey" PRIMARY KEY using index "forms_blocks_country_locales_pkey";

alter table "public"."forms_blocks_email_locales" add constraint "forms_blocks_email_locales_pkey" PRIMARY KEY using index "forms_blocks_email_locales_pkey";

alter table "public"."forms_blocks_message_locales" add constraint "forms_blocks_message_locales_pkey" PRIMARY KEY using index "forms_blocks_message_locales_pkey";

alter table "public"."forms_blocks_number_locales" add constraint "forms_blocks_number_locales_pkey" PRIMARY KEY using index "forms_blocks_number_locales_pkey";

alter table "public"."forms_blocks_select_locales" add constraint "forms_blocks_select_locales_pkey" PRIMARY KEY using index "forms_blocks_select_locales_pkey";

alter table "public"."forms_blocks_select_options_locales" add constraint "forms_blocks_select_options_locales_pkey" PRIMARY KEY using index "forms_blocks_select_options_locales_pkey";

alter table "public"."forms_blocks_state_locales" add constraint "forms_blocks_state_locales_pkey" PRIMARY KEY using index "forms_blocks_state_locales_pkey";

alter table "public"."forms_blocks_text_locales" add constraint "forms_blocks_text_locales_pkey" PRIMARY KEY using index "forms_blocks_text_locales_pkey";

alter table "public"."forms_blocks_textarea_locales" add constraint "forms_blocks_textarea_locales_pkey" PRIMARY KEY using index "forms_blocks_textarea_locales_pkey";

alter table "public"."forms_emails_locales" add constraint "forms_emails_locales_pkey" PRIMARY KEY using index "forms_emails_locales_pkey";

alter table "public"."forms_locales" add constraint "forms_locales_pkey" PRIMARY KEY using index "forms_locales_pkey";

alter table "public"."header_locales" add constraint "header_locales_pkey" PRIMARY KEY using index "header_locales_pkey";

alter table "public"."media_locales" add constraint "media_locales_pkey" PRIMARY KEY using index "media_locales_pkey";

alter table "public"."pages_locales" add constraint "pages_locales_pkey" PRIMARY KEY using index "pages_locales_pkey";

alter table "public"."posts_locales" add constraint "posts_locales_pkey" PRIMARY KEY using index "posts_locales_pkey";

alter table "public"."search_locales" add constraint "search_locales_pkey" PRIMARY KEY using index "search_locales_pkey";

alter table "public"."seasons_locales" add constraint "seasons_locales_pkey" PRIMARY KEY using index "seasons_locales_pkey";

alter table "public"."_pages_v_locales" add constraint "_pages_v_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES _pages_v(id) ON DELETE CASCADE not valid;

alter table "public"."_pages_v_locales" validate constraint "_pages_v_locales_parent_id_fk";

alter table "public"."_pages_v_locales" add constraint "_pages_v_locales_version_hero_home_art_image_id_media_id_fk" FOREIGN KEY (version_hero_home_art_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v_locales" validate constraint "_pages_v_locales_version_hero_home_art_image_id_media_id_fk";

alter table "public"."_pages_v_locales" add constraint "_pages_v_locales_version_hero_media_id_media_id_fk" FOREIGN KEY (version_hero_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v_locales" validate constraint "_pages_v_locales_version_hero_media_id_media_id_fk";

alter table "public"."_pages_v_locales" add constraint "_pages_v_locales_version_hero_title_media_id_media_id_fk" FOREIGN KEY (version_hero_title_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v_locales" validate constraint "_pages_v_locales_version_hero_title_media_id_media_id_fk";

alter table "public"."_pages_v_locales" add constraint "_pages_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY (version_meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v_locales" validate constraint "_pages_v_locales_version_meta_image_id_media_id_fk";

alter table "public"."_posts_v_locales" add constraint "_posts_v_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES _posts_v(id) ON DELETE CASCADE not valid;

alter table "public"."_posts_v_locales" validate constraint "_posts_v_locales_parent_id_fk";

alter table "public"."_posts_v_locales" add constraint "_posts_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY (version_meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_posts_v_locales" validate constraint "_posts_v_locales_version_meta_image_id_media_id_fk";

alter table "public"."categories_locales" add constraint "categories_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES categories(id) ON DELETE CASCADE not valid;

alter table "public"."categories_locales" validate constraint "categories_locales_parent_id_fk";

alter table "public"."footer_locales" add constraint "footer_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES footer(id) ON DELETE CASCADE not valid;

alter table "public"."footer_locales" validate constraint "footer_locales_parent_id_fk";

alter table "public"."footer_social_links_locales" add constraint "footer_social_links_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES footer_social_links(id) ON DELETE CASCADE not valid;

alter table "public"."footer_social_links_locales" validate constraint "footer_social_links_locales_parent_id_fk";

alter table "public"."forms_blocks_checkbox_locales" add constraint "forms_blocks_checkbox_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_checkbox(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_checkbox_locales" validate constraint "forms_blocks_checkbox_locales_parent_id_fk";

alter table "public"."forms_blocks_country_locales" add constraint "forms_blocks_country_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_country(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_country_locales" validate constraint "forms_blocks_country_locales_parent_id_fk";

alter table "public"."forms_blocks_email_locales" add constraint "forms_blocks_email_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_email(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_email_locales" validate constraint "forms_blocks_email_locales_parent_id_fk";

alter table "public"."forms_blocks_message_locales" add constraint "forms_blocks_message_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_message(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_message_locales" validate constraint "forms_blocks_message_locales_parent_id_fk";

alter table "public"."forms_blocks_number_locales" add constraint "forms_blocks_number_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_number(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_number_locales" validate constraint "forms_blocks_number_locales_parent_id_fk";

alter table "public"."forms_blocks_select_locales" add constraint "forms_blocks_select_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_select(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_select_locales" validate constraint "forms_blocks_select_locales_parent_id_fk";

alter table "public"."forms_blocks_select_options_locales" add constraint "forms_blocks_select_options_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_select_options(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_select_options_locales" validate constraint "forms_blocks_select_options_locales_parent_id_fk";

alter table "public"."forms_blocks_state_locales" add constraint "forms_blocks_state_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_state(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_state_locales" validate constraint "forms_blocks_state_locales_parent_id_fk";

alter table "public"."forms_blocks_text_locales" add constraint "forms_blocks_text_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_text(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_text_locales" validate constraint "forms_blocks_text_locales_parent_id_fk";

alter table "public"."forms_blocks_textarea_locales" add constraint "forms_blocks_textarea_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_blocks_textarea(id) ON DELETE CASCADE not valid;

alter table "public"."forms_blocks_textarea_locales" validate constraint "forms_blocks_textarea_locales_parent_id_fk";

alter table "public"."forms_emails_locales" add constraint "forms_emails_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms_emails(id) ON DELETE CASCADE not valid;

alter table "public"."forms_emails_locales" validate constraint "forms_emails_locales_parent_id_fk";

alter table "public"."forms_locales" add constraint "forms_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES forms(id) ON DELETE CASCADE not valid;

alter table "public"."forms_locales" validate constraint "forms_locales_parent_id_fk";

alter table "public"."header_locales" add constraint "header_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES header(id) ON DELETE CASCADE not valid;

alter table "public"."header_locales" validate constraint "header_locales_parent_id_fk";

alter table "public"."media_locales" add constraint "media_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES media(id) ON DELETE CASCADE not valid;

alter table "public"."media_locales" validate constraint "media_locales_parent_id_fk";

alter table "public"."pages_locales" add constraint "pages_locales_hero_home_art_image_id_media_id_fk" FOREIGN KEY (hero_home_art_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages_locales" validate constraint "pages_locales_hero_home_art_image_id_media_id_fk";

alter table "public"."pages_locales" add constraint "pages_locales_hero_media_id_media_id_fk" FOREIGN KEY (hero_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages_locales" validate constraint "pages_locales_hero_media_id_media_id_fk";

alter table "public"."pages_locales" add constraint "pages_locales_hero_title_media_id_media_id_fk" FOREIGN KEY (hero_title_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages_locales" validate constraint "pages_locales_hero_title_media_id_media_id_fk";

alter table "public"."pages_locales" add constraint "pages_locales_meta_image_id_media_id_fk" FOREIGN KEY (meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages_locales" validate constraint "pages_locales_meta_image_id_media_id_fk";

alter table "public"."pages_locales" add constraint "pages_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES pages(id) ON DELETE CASCADE not valid;

alter table "public"."pages_locales" validate constraint "pages_locales_parent_id_fk";

alter table "public"."posts_locales" add constraint "posts_locales_meta_image_id_media_id_fk" FOREIGN KEY (meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."posts_locales" validate constraint "posts_locales_meta_image_id_media_id_fk";

alter table "public"."posts_locales" add constraint "posts_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES posts(id) ON DELETE CASCADE not valid;

alter table "public"."posts_locales" validate constraint "posts_locales_parent_id_fk";

alter table "public"."search_locales" add constraint "search_locales_meta_image_id_media_id_fk" FOREIGN KEY (meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."search_locales" validate constraint "search_locales_meta_image_id_media_id_fk";

alter table "public"."search_locales" add constraint "search_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES search(id) ON DELETE CASCADE not valid;

alter table "public"."search_locales" validate constraint "search_locales_parent_id_fk";

alter table "public"."seasons_locales" add constraint "seasons_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES seasons(id) ON DELETE CASCADE not valid;

alter table "public"."seasons_locales" validate constraint "seasons_locales_parent_id_fk";

alter table "public"."_pages_v_blocks_archive" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_archive_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_content" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_content_columns" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_content_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_countdown" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_countdown_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_crew_list" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_crew_list_members" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_crew_list_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_cta" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_cta_links" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_cta_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_dashboard" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_dashboard_features" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_dashboard_map_places" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_dashboard_map_places_lines" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_dashboard_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_event_banner" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_event_banner_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_faq" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_faq_questions" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_faq_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_features" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_features_features" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_features_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_form_block" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_form_block_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_gallery" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_gallery_images" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_gallery_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_marquee" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_marquee_items" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_marquee_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_media_block" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_media_block_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_posts_archive" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_posts_archive_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_pricing" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_pricing_hotel_card_details" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_pricing_plans" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_pricing_rows" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_pricing_rows_checks" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_pricing_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_recommendations" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_recommendations_organizations" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_recommendations_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_schedule" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_schedule_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_social" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_social_links" alter column "_locale" drop default;

alter table "public"."_pages_v_blocks_social_stickers" alter column "_locale" drop default;

alter table "public"."_pages_v_version_hero_home_art_tags" alter column "_locale" drop default;

alter table "public"."_pages_v_version_hero_links" alter column "_locale" drop default;

alter table "public"."_pages_v_version_hero_meta" alter column "_locale" drop default;

alter table "public"."_pages_v_version_hero_stats" alter column "_locale" drop default;

alter table "public"."_pages_v_version_hero_stickers" alter column "_locale" drop default;

alter table "public"."categories_breadcrumbs" alter column "_locale" drop default;

alter table "public"."footer_columns" alter column "_locale" drop default;

alter table "public"."footer_columns_nav_items" alter column "_locale" drop default;

alter table "public"."header_nav_items" alter column "_locale" drop default;

alter table "public"."pages_blocks_archive" alter column "_locale" drop default;

alter table "public"."pages_blocks_archive_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_content" alter column "_locale" drop default;

alter table "public"."pages_blocks_content_columns" alter column "_locale" drop default;

alter table "public"."pages_blocks_content_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_countdown" alter column "_locale" drop default;

alter table "public"."pages_blocks_countdown_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_crew_list" alter column "_locale" drop default;

alter table "public"."pages_blocks_crew_list_members" alter column "_locale" drop default;

alter table "public"."pages_blocks_crew_list_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_cta" alter column "_locale" drop default;

alter table "public"."pages_blocks_cta_links" alter column "_locale" drop default;

alter table "public"."pages_blocks_cta_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_dashboard" alter column "_locale" drop default;

alter table "public"."pages_blocks_dashboard_features" alter column "_locale" drop default;

alter table "public"."pages_blocks_dashboard_map_places" alter column "_locale" drop default;

alter table "public"."pages_blocks_dashboard_map_places_lines" alter column "_locale" drop default;

alter table "public"."pages_blocks_dashboard_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_event_banner" alter column "_locale" drop default;

alter table "public"."pages_blocks_event_banner_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_faq" alter column "_locale" drop default;

alter table "public"."pages_blocks_faq_questions" alter column "_locale" drop default;

alter table "public"."pages_blocks_faq_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_features" alter column "_locale" drop default;

alter table "public"."pages_blocks_features_features" alter column "_locale" drop default;

alter table "public"."pages_blocks_features_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_form_block" alter column "_locale" drop default;

alter table "public"."pages_blocks_form_block_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_gallery" alter column "_locale" drop default;

alter table "public"."pages_blocks_gallery_images" alter column "_locale" drop default;

alter table "public"."pages_blocks_gallery_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_marquee" alter column "_locale" drop default;

alter table "public"."pages_blocks_marquee_items" alter column "_locale" drop default;

alter table "public"."pages_blocks_marquee_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_media_block" alter column "_locale" drop default;

alter table "public"."pages_blocks_media_block_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_posts_archive" alter column "_locale" drop default;

alter table "public"."pages_blocks_posts_archive_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_pricing" alter column "_locale" drop default;

alter table "public"."pages_blocks_pricing_hotel_card_details" alter column "_locale" drop default;

alter table "public"."pages_blocks_pricing_plans" alter column "_locale" drop default;

alter table "public"."pages_blocks_pricing_rows" alter column "_locale" drop default;

alter table "public"."pages_blocks_pricing_rows_checks" alter column "_locale" drop default;

alter table "public"."pages_blocks_pricing_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_recommendations" alter column "_locale" drop default;

alter table "public"."pages_blocks_recommendations_organizations" alter column "_locale" drop default;

alter table "public"."pages_blocks_recommendations_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_schedule" alter column "_locale" drop default;

alter table "public"."pages_blocks_schedule_stickers" alter column "_locale" drop default;

alter table "public"."pages_blocks_social" alter column "_locale" drop default;

alter table "public"."pages_blocks_social_links" alter column "_locale" drop default;

alter table "public"."pages_blocks_social_stickers" alter column "_locale" drop default;

alter table "public"."pages_hero_home_art_tags" alter column "_locale" drop default;

alter table "public"."pages_hero_links" alter column "_locale" drop default;

alter table "public"."pages_hero_meta" alter column "_locale" drop default;

alter table "public"."pages_hero_stats" alter column "_locale" drop default;

alter table "public"."pages_hero_stickers" alter column "_locale" drop default;

alter table "public"."search_categories" alter column "_locale" drop default;

alter table "public"."_pages_v" drop column "version_generate_slug";

alter table "public"."_pages_v" drop column "version_hero_eyebrow";

alter table "public"."_pages_v" drop column "version_hero_home_art_image_id";

alter table "public"."_pages_v" drop column "version_hero_home_title";

alter table "public"."_pages_v" drop column "version_hero_media_id";

alter table "public"."_pages_v" drop column "version_hero_rich_text";

alter table "public"."_pages_v" drop column "version_hero_title_media_id";

alter table "public"."_pages_v" drop column "version_hero_title_type";

alter table "public"."_pages_v" drop column "version_hero_type";

alter table "public"."_pages_v" drop column "version_meta_description";

alter table "public"."_pages_v" drop column "version_meta_image_id";

alter table "public"."_pages_v" drop column "version_meta_title";

alter table "public"."_pages_v" drop column "version_slug";

alter table "public"."_pages_v" drop column "version_title";

alter table "public"."_posts_v" drop column "version_content";

alter table "public"."_posts_v" drop column "version_credit_note";

alter table "public"."_posts_v" drop column "version_description";

alter table "public"."_posts_v" drop column "version_generate_slug";

alter table "public"."_posts_v" drop column "version_lead";

alter table "public"."_posts_v" drop column "version_meta_description";

alter table "public"."_posts_v" drop column "version_meta_image_id";

alter table "public"."_posts_v" drop column "version_meta_title";

alter table "public"."_posts_v" drop column "version_slug";

alter table "public"."_posts_v" drop column "version_title";

alter table "public"."categories" drop column "title";

alter table "public"."footer" drop column "copyright";

alter table "public"."footer" drop column "credit_note";

alter table "public"."footer" drop column "description";

alter table "public"."footer" drop column "logo_subtext";

alter table "public"."footer" drop column "logo_text";

alter table "public"."footer_social_links" drop column "label";

alter table "public"."forms" drop column "confirmation_message";

alter table "public"."forms" drop column "submit_button_label";

alter table "public"."forms_blocks_checkbox" drop column "label";

alter table "public"."forms_blocks_country" drop column "label";

alter table "public"."forms_blocks_email" drop column "label";

alter table "public"."forms_blocks_message" drop column "message";

alter table "public"."forms_blocks_number" drop column "label";

alter table "public"."forms_blocks_select" drop column "default_value";

alter table "public"."forms_blocks_select" drop column "label";

alter table "public"."forms_blocks_select_options" drop column "label";

alter table "public"."forms_blocks_state" drop column "label";

alter table "public"."forms_blocks_text" drop column "default_value";

alter table "public"."forms_blocks_text" drop column "label";

alter table "public"."forms_blocks_textarea" drop column "default_value";

alter table "public"."forms_blocks_textarea" drop column "label";

alter table "public"."forms_emails" drop column "message";

alter table "public"."forms_emails" drop column "subject";

alter table "public"."header" drop column "cta_enabled";

alter table "public"."header" drop column "cta_link_appearance";

alter table "public"."header" drop column "cta_link_label";

alter table "public"."header" drop column "cta_link_new_tab";

alter table "public"."header" drop column "cta_link_type";

alter table "public"."header" drop column "cta_link_url";

alter table "public"."header" drop column "logo_text";

alter table "public"."media" drop column "alt";

alter table "public"."media" drop column "caption";

alter table "public"."pages" drop column "generate_slug";

alter table "public"."pages" drop column "hero_eyebrow";

alter table "public"."pages" drop column "hero_home_art_image_id";

alter table "public"."pages" drop column "hero_home_title";

alter table "public"."pages" drop column "hero_media_id";

alter table "public"."pages" drop column "hero_rich_text";

alter table "public"."pages" drop column "hero_title_media_id";

alter table "public"."pages" drop column "hero_title_type";

alter table "public"."pages" drop column "hero_type";

alter table "public"."pages" drop column "meta_description";

alter table "public"."pages" drop column "meta_image_id";

alter table "public"."pages" drop column "meta_title";

alter table "public"."pages" drop column "slug";

alter table "public"."pages" drop column "title";

alter table "public"."posts" drop column "content";

alter table "public"."posts" drop column "credit_note";

alter table "public"."posts" drop column "description";

alter table "public"."posts" drop column "generate_slug";

alter table "public"."posts" drop column "lead";

alter table "public"."posts" drop column "meta_description";

alter table "public"."posts" drop column "meta_image_id";

alter table "public"."posts" drop column "meta_title";

alter table "public"."posts" drop column "slug";

alter table "public"."posts" drop column "title";

alter table "public"."search" drop column "meta_description";

alter table "public"."search" drop column "meta_image_id";

alter table "public"."search" drop column "meta_title";

alter table "public"."search" drop column "slug";

alter table "public"."search" drop column "title";

alter table "public"."seasons" drop column "title";
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
delete from "public"."_pages_v_blocks_archive" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_archive_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_content" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_content_columns" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_content_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_countdown" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_countdown_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_crew_list" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_crew_list_members" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_crew_list_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_cta" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_cta_links" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_cta_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_dashboard" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_dashboard_features" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_dashboard_map_places" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_dashboard_map_places_lines" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_dashboard_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_event_banner" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_event_banner_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_faq" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_faq_questions" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_faq_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_features" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_features_features" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_features_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_form_block" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_form_block_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_gallery" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_gallery_images" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_gallery_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_marquee" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_marquee_items" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_marquee_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_media_block" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_media_block_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_posts_archive" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_posts_archive_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_pricing" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_pricing_hotel_card_details" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_pricing_plans" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_pricing_rows" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_pricing_rows_checks" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_pricing_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_recommendations" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_recommendations_organizations" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_recommendations_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_schedule" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_schedule_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_social" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_social_links" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_blocks_social_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_rels" where "locale" is not null and "locale" <> 'pl';

delete from "public"."_pages_v_version_hero_home_art_tags" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_version_hero_links" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_version_hero_meta" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_version_hero_stats" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."_pages_v_version_hero_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."categories_breadcrumbs" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."footer_columns" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."footer_columns_nav_items" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."footer_rels" where "locale" is not null and "locale" <> 'pl';

delete from "public"."header_nav_items" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."header_rels" where "locale" is not null and "locale" <> 'pl';

delete from "public"."pages_blocks_archive" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_archive_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_content" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_content_columns" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_content_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_countdown" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_countdown_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_crew_list" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_crew_list_members" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_crew_list_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_cta" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_cta_links" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_cta_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_dashboard" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_dashboard_features" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_dashboard_map_places" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_dashboard_map_places_lines" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_dashboard_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_event_banner" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_event_banner_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_faq" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_faq_questions" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_faq_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_features" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_features_features" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_features_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_form_block" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_form_block_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_gallery" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_gallery_images" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_gallery_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_marquee" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_marquee_items" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_marquee_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_media_block" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_media_block_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_posts_archive" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_posts_archive_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_pricing" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_pricing_hotel_card_details" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_pricing_plans" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_pricing_rows" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_pricing_rows_checks" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_pricing_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_recommendations" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_recommendations_organizations" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_recommendations_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_schedule" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_schedule_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_social" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_social_links" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_blocks_social_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_hero_home_art_tags" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_hero_links" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_hero_meta" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_hero_stats" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_hero_stickers" where "_locale" is not null and "_locale" <> 'pl';

delete from "public"."pages_rels" where "locale" is not null and "locale" <> 'pl';

delete from "public"."search_categories" where "_locale" is not null and "_locale" <> 'pl';

alter table "public"."_pages_v" add column "version_generate_slug" boolean default true;

alter table "public"."_pages_v" add column "version_hero_eyebrow" character varying;

alter table "public"."_pages_v" add column "version_hero_home_art_image_id" integer;

alter table "public"."_pages_v" add column "version_hero_home_title" character varying;

alter table "public"."_pages_v" add column "version_hero_media_id" integer;

alter table "public"."_pages_v" add column "version_hero_rich_text" jsonb;

alter table "public"."_pages_v" add column "version_hero_title_media_id" integer;

alter table "public"."_pages_v" add column "version_hero_title_type" enum__pages_v_version_hero_title_type default 'text'::enum__pages_v_version_hero_title_type;

alter table "public"."_pages_v" add column "version_hero_type" enum__pages_v_version_hero_type default 'lowImpact'::enum__pages_v_version_hero_type;

alter table "public"."_pages_v" add column "version_meta_description" character varying;

alter table "public"."_pages_v" add column "version_meta_image_id" integer;

alter table "public"."_pages_v" add column "version_meta_title" character varying;

alter table "public"."_pages_v" add column "version_slug" character varying;

alter table "public"."_pages_v" add column "version_title" character varying;

alter table "public"."_posts_v" add column "version_content" jsonb;

alter table "public"."_posts_v" add column "version_credit_note" character varying;

alter table "public"."_posts_v" add column "version_description" character varying;

alter table "public"."_posts_v" add column "version_generate_slug" boolean default true;

alter table "public"."_posts_v" add column "version_lead" character varying;

alter table "public"."_posts_v" add column "version_meta_description" character varying;

alter table "public"."_posts_v" add column "version_meta_image_id" integer;

alter table "public"."_posts_v" add column "version_meta_title" character varying;

alter table "public"."_posts_v" add column "version_slug" character varying;

alter table "public"."_posts_v" add column "version_title" character varying;

alter table "public"."categories" add column "title" character varying;

alter table "public"."footer" add column "copyright" character varying;

alter table "public"."footer" add column "credit_note" character varying;

alter table "public"."footer" add column "description" character varying;

alter table "public"."footer" add column "logo_subtext" character varying;

alter table "public"."footer" add column "logo_text" character varying;

alter table "public"."footer_social_links" add column "label" character varying;

alter table "public"."forms" add column "confirmation_message" jsonb;

alter table "public"."forms" add column "submit_button_label" character varying;

alter table "public"."forms_blocks_checkbox" add column "label" character varying;

alter table "public"."forms_blocks_country" add column "label" character varying;

alter table "public"."forms_blocks_email" add column "label" character varying;

alter table "public"."forms_blocks_message" add column "message" jsonb;

alter table "public"."forms_blocks_number" add column "label" character varying;

alter table "public"."forms_blocks_select" add column "default_value" character varying;

alter table "public"."forms_blocks_select" add column "label" character varying;

alter table "public"."forms_blocks_select_options" add column "label" character varying;

alter table "public"."forms_blocks_state" add column "label" character varying;

alter table "public"."forms_blocks_text" add column "default_value" character varying;

alter table "public"."forms_blocks_text" add column "label" character varying;

alter table "public"."forms_blocks_textarea" add column "default_value" character varying;

alter table "public"."forms_blocks_textarea" add column "label" character varying;

alter table "public"."forms_emails" add column "message" jsonb;

alter table "public"."forms_emails" add column "subject" character varying default 'You''ve received a new message.'::character varying;

alter table "public"."header" add column "cta_enabled" boolean default true;

alter table "public"."header" add column "cta_link_appearance" enum_header_cta_link_appearance default 'default'::enum_header_cta_link_appearance;

alter table "public"."header" add column "cta_link_label" character varying;

alter table "public"."header" add column "cta_link_new_tab" boolean;

alter table "public"."header" add column "cta_link_type" enum_header_cta_link_type default 'reference'::enum_header_cta_link_type;

alter table "public"."header" add column "cta_link_url" character varying;

alter table "public"."header" add column "logo_text" character varying;

alter table "public"."media" add column "alt" character varying;

alter table "public"."media" add column "caption" jsonb;

alter table "public"."pages" add column "generate_slug" boolean default true;

alter table "public"."pages" add column "hero_eyebrow" character varying;

alter table "public"."pages" add column "hero_home_art_image_id" integer;

alter table "public"."pages" add column "hero_home_title" character varying;

alter table "public"."pages" add column "hero_media_id" integer;

alter table "public"."pages" add column "hero_rich_text" jsonb;

alter table "public"."pages" add column "hero_title_media_id" integer;

alter table "public"."pages" add column "hero_title_type" enum_pages_hero_title_type default 'text'::enum_pages_hero_title_type;

alter table "public"."pages" add column "hero_type" enum_pages_hero_type default 'lowImpact'::enum_pages_hero_type;

alter table "public"."pages" add column "meta_description" character varying;

alter table "public"."pages" add column "meta_image_id" integer;

alter table "public"."pages" add column "meta_title" character varying;

alter table "public"."pages" add column "slug" character varying;

alter table "public"."pages" add column "title" character varying;

alter table "public"."posts" add column "content" jsonb;

alter table "public"."posts" add column "credit_note" character varying;

alter table "public"."posts" add column "description" character varying;

alter table "public"."posts" add column "generate_slug" boolean default true;

alter table "public"."posts" add column "lead" character varying;

alter table "public"."posts" add column "meta_description" character varying;

alter table "public"."posts" add column "meta_image_id" integer;

alter table "public"."posts" add column "meta_title" character varying;

alter table "public"."posts" add column "slug" character varying;

alter table "public"."posts" add column "title" character varying;

alter table "public"."search" add column "meta_description" character varying;

alter table "public"."search" add column "meta_image_id" integer;

alter table "public"."search" add column "meta_title" character varying;

alter table "public"."search" add column "slug" character varying;

alter table "public"."search" add column "title" character varying;

alter table "public"."seasons" add column "title" character varying;

update "public"."_pages_v" b set "version_generate_slug" = l."version_generate_slug", "version_hero_eyebrow" = l."version_hero_eyebrow", "version_hero_home_art_image_id" = l."version_hero_home_art_image_id", "version_hero_home_title" = l."version_hero_home_title", "version_hero_media_id" = l."version_hero_media_id", "version_hero_rich_text" = l."version_hero_rich_text", "version_hero_title_media_id" = l."version_hero_title_media_id", "version_hero_title_type" = l."version_hero_title_type", "version_hero_type" = l."version_hero_type", "version_meta_description" = l."version_meta_description", "version_meta_image_id" = l."version_meta_image_id", "version_meta_title" = l."version_meta_title", "version_slug" = l."version_slug", "version_title" = l."version_title"
  from "public"."_pages_v_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."_posts_v" b set "version_content" = l."version_content", "version_credit_note" = l."version_credit_note", "version_description" = l."version_description", "version_generate_slug" = l."version_generate_slug", "version_lead" = l."version_lead", "version_meta_description" = l."version_meta_description", "version_meta_image_id" = l."version_meta_image_id", "version_meta_title" = l."version_meta_title", "version_slug" = l."version_slug", "version_title" = l."version_title"
  from "public"."_posts_v_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."categories" b set "title" = l."title"
  from "public"."categories_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."footer" b set "copyright" = l."copyright", "credit_note" = l."credit_note", "description" = l."description", "logo_subtext" = l."logo_subtext", "logo_text" = l."logo_text"
  from "public"."footer_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."footer_social_links" b set "label" = l."label"
  from "public"."footer_social_links_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms" b set "confirmation_message" = l."confirmation_message", "submit_button_label" = l."submit_button_label"
  from "public"."forms_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_checkbox" b set "label" = l."label"
  from "public"."forms_blocks_checkbox_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_country" b set "label" = l."label"
  from "public"."forms_blocks_country_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_email" b set "label" = l."label"
  from "public"."forms_blocks_email_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_message" b set "message" = l."message"
  from "public"."forms_blocks_message_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_number" b set "label" = l."label"
  from "public"."forms_blocks_number_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_select" b set "default_value" = l."default_value", "label" = l."label"
  from "public"."forms_blocks_select_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_select_options" b set "label" = l."label"
  from "public"."forms_blocks_select_options_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_state" b set "label" = l."label"
  from "public"."forms_blocks_state_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_text" b set "default_value" = l."default_value", "label" = l."label"
  from "public"."forms_blocks_text_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_blocks_textarea" b set "default_value" = l."default_value", "label" = l."label"
  from "public"."forms_blocks_textarea_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."forms_emails" b set "message" = l."message", "subject" = l."subject"
  from "public"."forms_emails_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."header" b set "cta_enabled" = l."cta_enabled", "cta_link_appearance" = l."cta_link_appearance", "cta_link_label" = l."cta_link_label", "cta_link_new_tab" = l."cta_link_new_tab", "cta_link_type" = l."cta_link_type", "cta_link_url" = l."cta_link_url", "logo_text" = l."logo_text"
  from "public"."header_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."media" b set "alt" = l."alt", "caption" = l."caption"
  from "public"."media_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."pages" b set "generate_slug" = l."generate_slug", "hero_eyebrow" = l."hero_eyebrow", "hero_home_art_image_id" = l."hero_home_art_image_id", "hero_home_title" = l."hero_home_title", "hero_media_id" = l."hero_media_id", "hero_rich_text" = l."hero_rich_text", "hero_title_media_id" = l."hero_title_media_id", "hero_title_type" = l."hero_title_type", "hero_type" = l."hero_type", "meta_description" = l."meta_description", "meta_image_id" = l."meta_image_id", "meta_title" = l."meta_title", "slug" = l."slug", "title" = l."title"
  from "public"."pages_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."posts" b set "content" = l."content", "credit_note" = l."credit_note", "description" = l."description", "generate_slug" = l."generate_slug", "lead" = l."lead", "meta_description" = l."meta_description", "meta_image_id" = l."meta_image_id", "meta_title" = l."meta_title", "slug" = l."slug", "title" = l."title"
  from "public"."posts_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."search" b set "meta_description" = l."meta_description", "meta_image_id" = l."meta_image_id", "meta_title" = l."meta_title", "slug" = l."slug", "title" = l."title"
  from "public"."search_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

update "public"."seasons" b set "title" = l."title"
  from "public"."seasons_locales" l where l."_parent_id" = b."id" and l."_locale" = 'pl';

alter table "public"."categories" alter column "title" set not null;

alter table "public"."footer_social_links" alter column "label" set not null;

alter table "public"."forms_blocks_select_options" alter column "label" set not null;

alter table "public"."forms_emails" alter column "subject" set not null;

alter table "public"."header" alter column "cta_link_label" set not null;

alter table "public"."seasons" alter column "title" set not null;

alter table "public"."_pages_v_locales" drop constraint if exists "_pages_v_locales_parent_id_fk";

alter table "public"."_pages_v_locales" drop constraint if exists "_pages_v_locales_version_hero_home_art_image_id_media_id_fk";

alter table "public"."_pages_v_locales" drop constraint if exists "_pages_v_locales_version_hero_media_id_media_id_fk";

alter table "public"."_pages_v_locales" drop constraint if exists "_pages_v_locales_version_hero_title_media_id_media_id_fk";

alter table "public"."_pages_v_locales" drop constraint if exists "_pages_v_locales_version_meta_image_id_media_id_fk";

alter table "public"."_posts_v_locales" drop constraint if exists "_posts_v_locales_parent_id_fk";

alter table "public"."_posts_v_locales" drop constraint if exists "_posts_v_locales_version_meta_image_id_media_id_fk";

alter table "public"."categories_locales" drop constraint if exists "categories_locales_parent_id_fk";

alter table "public"."footer_locales" drop constraint if exists "footer_locales_parent_id_fk";

alter table "public"."footer_social_links_locales" drop constraint if exists "footer_social_links_locales_parent_id_fk";

alter table "public"."forms_blocks_checkbox_locales" drop constraint if exists "forms_blocks_checkbox_locales_parent_id_fk";

alter table "public"."forms_blocks_country_locales" drop constraint if exists "forms_blocks_country_locales_parent_id_fk";

alter table "public"."forms_blocks_email_locales" drop constraint if exists "forms_blocks_email_locales_parent_id_fk";

alter table "public"."forms_blocks_message_locales" drop constraint if exists "forms_blocks_message_locales_parent_id_fk";

alter table "public"."forms_blocks_number_locales" drop constraint if exists "forms_blocks_number_locales_parent_id_fk";

alter table "public"."forms_blocks_select_locales" drop constraint if exists "forms_blocks_select_locales_parent_id_fk";

alter table "public"."forms_blocks_select_options_locales" drop constraint if exists "forms_blocks_select_options_locales_parent_id_fk";

alter table "public"."forms_blocks_state_locales" drop constraint if exists "forms_blocks_state_locales_parent_id_fk";

alter table "public"."forms_blocks_text_locales" drop constraint if exists "forms_blocks_text_locales_parent_id_fk";

alter table "public"."forms_blocks_textarea_locales" drop constraint if exists "forms_blocks_textarea_locales_parent_id_fk";

alter table "public"."forms_emails_locales" drop constraint if exists "forms_emails_locales_parent_id_fk";

alter table "public"."forms_locales" drop constraint if exists "forms_locales_parent_id_fk";

alter table "public"."header_locales" drop constraint if exists "header_locales_parent_id_fk";

alter table "public"."media_locales" drop constraint if exists "media_locales_parent_id_fk";

alter table "public"."pages_locales" drop constraint if exists "pages_locales_hero_home_art_image_id_media_id_fk";

alter table "public"."pages_locales" drop constraint if exists "pages_locales_hero_media_id_media_id_fk";

alter table "public"."pages_locales" drop constraint if exists "pages_locales_hero_title_media_id_media_id_fk";

alter table "public"."pages_locales" drop constraint if exists "pages_locales_meta_image_id_media_id_fk";

alter table "public"."pages_locales" drop constraint if exists "pages_locales_parent_id_fk";

alter table "public"."posts_locales" drop constraint if exists "posts_locales_meta_image_id_media_id_fk";

alter table "public"."posts_locales" drop constraint if exists "posts_locales_parent_id_fk";

alter table "public"."search_locales" drop constraint if exists "search_locales_meta_image_id_media_id_fk";

alter table "public"."search_locales" drop constraint if exists "search_locales_parent_id_fk";

alter table "public"."seasons_locales" drop constraint if exists "seasons_locales_parent_id_fk";

alter table "public"."_pages_v_locales" drop constraint if exists "_pages_v_locales_pkey";

alter table "public"."_posts_v_locales" drop constraint if exists "_posts_v_locales_pkey";

alter table "public"."categories_locales" drop constraint if exists "categories_locales_pkey";

alter table "public"."footer_locales" drop constraint if exists "footer_locales_pkey";

alter table "public"."footer_social_links_locales" drop constraint if exists "footer_social_links_locales_pkey";

alter table "public"."forms_blocks_checkbox_locales" drop constraint if exists "forms_blocks_checkbox_locales_pkey";

alter table "public"."forms_blocks_country_locales" drop constraint if exists "forms_blocks_country_locales_pkey";

alter table "public"."forms_blocks_email_locales" drop constraint if exists "forms_blocks_email_locales_pkey";

alter table "public"."forms_blocks_message_locales" drop constraint if exists "forms_blocks_message_locales_pkey";

alter table "public"."forms_blocks_number_locales" drop constraint if exists "forms_blocks_number_locales_pkey";

alter table "public"."forms_blocks_select_locales" drop constraint if exists "forms_blocks_select_locales_pkey";

alter table "public"."forms_blocks_select_options_locales" drop constraint if exists "forms_blocks_select_options_locales_pkey";

alter table "public"."forms_blocks_state_locales" drop constraint if exists "forms_blocks_state_locales_pkey";

alter table "public"."forms_blocks_text_locales" drop constraint if exists "forms_blocks_text_locales_pkey";

alter table "public"."forms_blocks_textarea_locales" drop constraint if exists "forms_blocks_textarea_locales_pkey";

alter table "public"."forms_emails_locales" drop constraint if exists "forms_emails_locales_pkey";

alter table "public"."forms_locales" drop constraint if exists "forms_locales_pkey";

alter table "public"."header_locales" drop constraint if exists "header_locales_pkey";

alter table "public"."media_locales" drop constraint if exists "media_locales_pkey";

alter table "public"."pages_locales" drop constraint if exists "pages_locales_pkey";

alter table "public"."posts_locales" drop constraint if exists "posts_locales_pkey";

alter table "public"."search_locales" drop constraint if exists "search_locales_pkey";

alter table "public"."seasons_locales" drop constraint if exists "seasons_locales_pkey";

drop index if exists "public"."_pages_v_blocks_archive_locale_idx";

drop index if exists "public"."_pages_v_blocks_archive_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_content_columns_locale_idx";

drop index if exists "public"."_pages_v_blocks_content_locale_idx";

drop index if exists "public"."_pages_v_blocks_content_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_countdown_locale_idx";

drop index if exists "public"."_pages_v_blocks_countdown_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_crew_list_locale_idx";

drop index if exists "public"."_pages_v_blocks_crew_list_members_locale_idx";

drop index if exists "public"."_pages_v_blocks_crew_list_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_cta_links_locale_idx";

drop index if exists "public"."_pages_v_blocks_cta_locale_idx";

drop index if exists "public"."_pages_v_blocks_cta_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_dashboard_features_locale_idx";

drop index if exists "public"."_pages_v_blocks_dashboard_locale_idx";

drop index if exists "public"."_pages_v_blocks_dashboard_map_places_lines_locale_idx";

drop index if exists "public"."_pages_v_blocks_dashboard_map_places_locale_idx";

drop index if exists "public"."_pages_v_blocks_dashboard_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_event_banner_locale_idx";

drop index if exists "public"."_pages_v_blocks_event_banner_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_faq_locale_idx";

drop index if exists "public"."_pages_v_blocks_faq_questions_locale_idx";

drop index if exists "public"."_pages_v_blocks_faq_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_features_features_locale_idx";

drop index if exists "public"."_pages_v_blocks_features_locale_idx";

drop index if exists "public"."_pages_v_blocks_features_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_form_block_locale_idx";

drop index if exists "public"."_pages_v_blocks_form_block_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_gallery_images_locale_idx";

drop index if exists "public"."_pages_v_blocks_gallery_locale_idx";

drop index if exists "public"."_pages_v_blocks_gallery_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_marquee_items_locale_idx";

drop index if exists "public"."_pages_v_blocks_marquee_locale_idx";

drop index if exists "public"."_pages_v_blocks_marquee_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_media_block_locale_idx";

drop index if exists "public"."_pages_v_blocks_media_block_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_posts_archive_locale_idx";

drop index if exists "public"."_pages_v_blocks_posts_archive_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_pricing_hotel_card_details_locale_idx";

drop index if exists "public"."_pages_v_blocks_pricing_locale_idx";

drop index if exists "public"."_pages_v_blocks_pricing_plans_locale_idx";

drop index if exists "public"."_pages_v_blocks_pricing_rows_checks_locale_idx";

drop index if exists "public"."_pages_v_blocks_pricing_rows_locale_idx";

drop index if exists "public"."_pages_v_blocks_pricing_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_recommendations_locale_idx";

drop index if exists "public"."_pages_v_blocks_recommendations_organizations_locale_idx";

drop index if exists "public"."_pages_v_blocks_recommendations_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_schedule_locale_idx";

drop index if exists "public"."_pages_v_blocks_schedule_stickers_locale_idx";

drop index if exists "public"."_pages_v_blocks_social_links_locale_idx";

drop index if exists "public"."_pages_v_blocks_social_locale_idx";

drop index if exists "public"."_pages_v_blocks_social_stickers_locale_idx";

drop index if exists "public"."_pages_v_locales_locale_parent_id_unique";

drop index if exists "public"."_pages_v_locales_pkey";

drop index if exists "public"."_pages_v_published_locale_idx";

drop index if exists "public"."_pages_v_rels_locale_idx";

drop index if exists "public"."_pages_v_snapshot_idx";

drop index if exists "public"."_pages_v_version_hero_home_art_tags_locale_idx";

drop index if exists "public"."_pages_v_version_hero_links_locale_idx";

drop index if exists "public"."_pages_v_version_hero_meta_locale_idx";

drop index if exists "public"."_pages_v_version_hero_stats_locale_idx";

drop index if exists "public"."_pages_v_version_hero_stickers_locale_idx";

drop index if exists "public"."_posts_v_locales_locale_parent_id_unique";

drop index if exists "public"."_posts_v_locales_pkey";

drop index if exists "public"."_posts_v_published_locale_idx";

drop index if exists "public"."_posts_v_snapshot_idx";

drop index if exists "public"."categories_breadcrumbs_locale_idx";

drop index if exists "public"."categories_locales_locale_parent_id_unique";

drop index if exists "public"."categories_locales_pkey";

drop index if exists "public"."footer_columns_locale_idx";

drop index if exists "public"."footer_columns_nav_items_locale_idx";

drop index if exists "public"."footer_locales_locale_parent_id_unique";

drop index if exists "public"."footer_locales_pkey";

drop index if exists "public"."footer_rels_locale_idx";

drop index if exists "public"."footer_social_links_locales_locale_parent_id_unique";

drop index if exists "public"."footer_social_links_locales_pkey";

drop index if exists "public"."forms_blocks_checkbox_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_checkbox_locales_pkey";

drop index if exists "public"."forms_blocks_country_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_country_locales_pkey";

drop index if exists "public"."forms_blocks_email_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_email_locales_pkey";

drop index if exists "public"."forms_blocks_message_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_message_locales_pkey";

drop index if exists "public"."forms_blocks_number_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_number_locales_pkey";

drop index if exists "public"."forms_blocks_select_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_select_locales_pkey";

drop index if exists "public"."forms_blocks_select_options_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_select_options_locales_pkey";

drop index if exists "public"."forms_blocks_state_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_state_locales_pkey";

drop index if exists "public"."forms_blocks_text_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_text_locales_pkey";

drop index if exists "public"."forms_blocks_textarea_locales_locale_parent_id_unique";

drop index if exists "public"."forms_blocks_textarea_locales_pkey";

drop index if exists "public"."forms_emails_locales_locale_parent_id_unique";

drop index if exists "public"."forms_emails_locales_pkey";

drop index if exists "public"."forms_locales_locale_parent_id_unique";

drop index if exists "public"."forms_locales_pkey";

drop index if exists "public"."header_locales_locale_parent_id_unique";

drop index if exists "public"."header_locales_pkey";

drop index if exists "public"."header_nav_items_locale_idx";

drop index if exists "public"."header_rels_locale_idx";

drop index if exists "public"."media_locales_locale_parent_id_unique";

drop index if exists "public"."media_locales_pkey";

drop index if exists "public"."pages_blocks_archive_locale_idx";

drop index if exists "public"."pages_blocks_archive_stickers_locale_idx";

drop index if exists "public"."pages_blocks_content_columns_locale_idx";

drop index if exists "public"."pages_blocks_content_locale_idx";

drop index if exists "public"."pages_blocks_content_stickers_locale_idx";

drop index if exists "public"."pages_blocks_countdown_locale_idx";

drop index if exists "public"."pages_blocks_countdown_stickers_locale_idx";

drop index if exists "public"."pages_blocks_crew_list_locale_idx";

drop index if exists "public"."pages_blocks_crew_list_members_locale_idx";

drop index if exists "public"."pages_blocks_crew_list_stickers_locale_idx";

drop index if exists "public"."pages_blocks_cta_links_locale_idx";

drop index if exists "public"."pages_blocks_cta_locale_idx";

drop index if exists "public"."pages_blocks_cta_stickers_locale_idx";

drop index if exists "public"."pages_blocks_dashboard_features_locale_idx";

drop index if exists "public"."pages_blocks_dashboard_locale_idx";

drop index if exists "public"."pages_blocks_dashboard_map_places_lines_locale_idx";

drop index if exists "public"."pages_blocks_dashboard_map_places_locale_idx";

drop index if exists "public"."pages_blocks_dashboard_stickers_locale_idx";

drop index if exists "public"."pages_blocks_event_banner_locale_idx";

drop index if exists "public"."pages_blocks_event_banner_stickers_locale_idx";

drop index if exists "public"."pages_blocks_faq_locale_idx";

drop index if exists "public"."pages_blocks_faq_questions_locale_idx";

drop index if exists "public"."pages_blocks_faq_stickers_locale_idx";

drop index if exists "public"."pages_blocks_features_features_locale_idx";

drop index if exists "public"."pages_blocks_features_locale_idx";

drop index if exists "public"."pages_blocks_features_stickers_locale_idx";

drop index if exists "public"."pages_blocks_form_block_locale_idx";

drop index if exists "public"."pages_blocks_form_block_stickers_locale_idx";

drop index if exists "public"."pages_blocks_gallery_images_locale_idx";

drop index if exists "public"."pages_blocks_gallery_locale_idx";

drop index if exists "public"."pages_blocks_gallery_stickers_locale_idx";

drop index if exists "public"."pages_blocks_marquee_items_locale_idx";

drop index if exists "public"."pages_blocks_marquee_locale_idx";

drop index if exists "public"."pages_blocks_marquee_stickers_locale_idx";

drop index if exists "public"."pages_blocks_media_block_locale_idx";

drop index if exists "public"."pages_blocks_media_block_stickers_locale_idx";

drop index if exists "public"."pages_blocks_posts_archive_locale_idx";

drop index if exists "public"."pages_blocks_posts_archive_stickers_locale_idx";

drop index if exists "public"."pages_blocks_pricing_hotel_card_details_locale_idx";

drop index if exists "public"."pages_blocks_pricing_locale_idx";

drop index if exists "public"."pages_blocks_pricing_plans_locale_idx";

drop index if exists "public"."pages_blocks_pricing_rows_checks_locale_idx";

drop index if exists "public"."pages_blocks_pricing_rows_locale_idx";

drop index if exists "public"."pages_blocks_pricing_stickers_locale_idx";

drop index if exists "public"."pages_blocks_recommendations_locale_idx";

drop index if exists "public"."pages_blocks_recommendations_organizations_locale_idx";

drop index if exists "public"."pages_blocks_recommendations_stickers_locale_idx";

drop index if exists "public"."pages_blocks_schedule_locale_idx";

drop index if exists "public"."pages_blocks_schedule_stickers_locale_idx";

drop index if exists "public"."pages_blocks_social_links_locale_idx";

drop index if exists "public"."pages_blocks_social_locale_idx";

drop index if exists "public"."pages_blocks_social_stickers_locale_idx";

drop index if exists "public"."pages_hero_home_art_tags_locale_idx";

drop index if exists "public"."pages_hero_links_locale_idx";

drop index if exists "public"."pages_hero_meta_locale_idx";

drop index if exists "public"."pages_hero_stats_locale_idx";

drop index if exists "public"."pages_hero_stickers_locale_idx";

drop index if exists "public"."pages_locales_locale_parent_id_unique";

drop index if exists "public"."pages_locales_pkey";

drop index if exists "public"."pages_rels_locale_idx";

drop index if exists "public"."posts_locales_locale_parent_id_unique";

drop index if exists "public"."posts_locales_pkey";

drop index if exists "public"."search_categories_locale_idx";

drop index if exists "public"."search_locales_locale_parent_id_unique";

drop index if exists "public"."search_locales_pkey";

drop index if exists "public"."seasons_locales_locale_parent_id_unique";

drop index if exists "public"."seasons_locales_pkey";

drop index if exists "public"."_pages_v_rels_categories_id_idx";

drop index if exists "public"."_pages_v_rels_pages_id_idx";

drop index if exists "public"."_pages_v_rels_posts_id_idx";

drop index if exists "public"."_pages_v_version_hero_home_art_version_hero_home_art_ima_idx";

drop index if exists "public"."_pages_v_version_hero_version_hero_media_idx";

drop index if exists "public"."_pages_v_version_hero_version_hero_title_media_idx";

drop index if exists "public"."_pages_v_version_meta_version_meta_image_idx";

drop index if exists "public"."_pages_v_version_version_slug_idx";

drop index if exists "public"."_posts_v_version_meta_version_meta_image_idx";

drop index if exists "public"."_posts_v_version_version_slug_idx";

drop index if exists "public"."footer_rels_pages_id_idx";

drop index if exists "public"."footer_rels_posts_id_idx";

drop index if exists "public"."header_rels_pages_id_idx";

drop index if exists "public"."header_rels_posts_id_idx";

drop index if exists "public"."pages_hero_hero_media_idx";

drop index if exists "public"."pages_hero_hero_title_media_idx";

drop index if exists "public"."pages_hero_home_art_hero_home_art_image_idx";

drop index if exists "public"."pages_meta_meta_image_idx";

drop index if exists "public"."pages_rels_categories_id_idx";

drop index if exists "public"."pages_rels_pages_id_idx";

drop index if exists "public"."pages_rels_posts_id_idx";

drop index if exists "public"."pages_slug_idx";

drop index if exists "public"."posts_meta_meta_image_idx";

drop index if exists "public"."posts_slug_idx";

drop index if exists "public"."search_meta_meta_image_idx";

drop index if exists "public"."search_slug_idx";

drop table "public"."_pages_v_locales";

drop table "public"."_posts_v_locales";

drop table "public"."categories_locales";

drop table "public"."footer_locales";

drop table "public"."footer_social_links_locales";

drop table "public"."forms_blocks_checkbox_locales";

drop table "public"."forms_blocks_country_locales";

drop table "public"."forms_blocks_email_locales";

drop table "public"."forms_blocks_message_locales";

drop table "public"."forms_blocks_number_locales";

drop table "public"."forms_blocks_select_locales";

drop table "public"."forms_blocks_select_options_locales";

drop table "public"."forms_blocks_state_locales";

drop table "public"."forms_blocks_text_locales";

drop table "public"."forms_blocks_textarea_locales";

drop table "public"."forms_emails_locales";

drop table "public"."forms_locales";

drop table "public"."header_locales";

drop table "public"."media_locales";

drop table "public"."pages_locales";

drop table "public"."posts_locales";

drop table "public"."search_locales";

drop table "public"."seasons_locales";

alter table "public"."_pages_v" drop column "published_locale";

alter table "public"."_pages_v" drop column "snapshot";

alter table "public"."_pages_v_blocks_archive" drop column "_locale";

alter table "public"."_pages_v_blocks_archive_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_content" drop column "_locale";

alter table "public"."_pages_v_blocks_content_columns" drop column "_locale";

alter table "public"."_pages_v_blocks_content_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_countdown" drop column "_locale";

alter table "public"."_pages_v_blocks_countdown_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_crew_list" drop column "_locale";

alter table "public"."_pages_v_blocks_crew_list_members" drop column "_locale";

alter table "public"."_pages_v_blocks_crew_list_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_cta" drop column "_locale";

alter table "public"."_pages_v_blocks_cta_links" drop column "_locale";

alter table "public"."_pages_v_blocks_cta_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_dashboard" drop column "_locale";

alter table "public"."_pages_v_blocks_dashboard_features" drop column "_locale";

alter table "public"."_pages_v_blocks_dashboard_map_places" drop column "_locale";

alter table "public"."_pages_v_blocks_dashboard_map_places_lines" drop column "_locale";

alter table "public"."_pages_v_blocks_dashboard_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_event_banner" drop column "_locale";

alter table "public"."_pages_v_blocks_event_banner_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_faq" drop column "_locale";

alter table "public"."_pages_v_blocks_faq_questions" drop column "_locale";

alter table "public"."_pages_v_blocks_faq_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_features" drop column "_locale";

alter table "public"."_pages_v_blocks_features_features" drop column "_locale";

alter table "public"."_pages_v_blocks_features_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_form_block" drop column "_locale";

alter table "public"."_pages_v_blocks_form_block_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_gallery" drop column "_locale";

alter table "public"."_pages_v_blocks_gallery_images" drop column "_locale";

alter table "public"."_pages_v_blocks_gallery_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_marquee" drop column "_locale";

alter table "public"."_pages_v_blocks_marquee_items" drop column "_locale";

alter table "public"."_pages_v_blocks_marquee_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_media_block" drop column "_locale";

alter table "public"."_pages_v_blocks_media_block_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_posts_archive" drop column "_locale";

alter table "public"."_pages_v_blocks_posts_archive_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_pricing" drop column "_locale";

alter table "public"."_pages_v_blocks_pricing_hotel_card_details" drop column "_locale";

alter table "public"."_pages_v_blocks_pricing_plans" drop column "_locale";

alter table "public"."_pages_v_blocks_pricing_rows" drop column "_locale";

alter table "public"."_pages_v_blocks_pricing_rows_checks" drop column "_locale";

alter table "public"."_pages_v_blocks_pricing_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_recommendations" drop column "_locale";

alter table "public"."_pages_v_blocks_recommendations_organizations" drop column "_locale";

alter table "public"."_pages_v_blocks_recommendations_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_schedule" drop column "_locale";

alter table "public"."_pages_v_blocks_schedule_stickers" drop column "_locale";

alter table "public"."_pages_v_blocks_social" drop column "_locale";

alter table "public"."_pages_v_blocks_social_links" drop column "_locale";

alter table "public"."_pages_v_blocks_social_stickers" drop column "_locale";

alter table "public"."_pages_v_rels" drop column "locale";

alter table "public"."_pages_v_version_hero_home_art_tags" drop column "_locale";

alter table "public"."_pages_v_version_hero_links" drop column "_locale";

alter table "public"."_pages_v_version_hero_meta" drop column "_locale";

alter table "public"."_pages_v_version_hero_stats" drop column "_locale";

alter table "public"."_pages_v_version_hero_stickers" drop column "_locale";

alter table "public"."_posts_v" drop column "published_locale";

alter table "public"."_posts_v" drop column "snapshot";

alter table "public"."categories_breadcrumbs" drop column "_locale";

alter table "public"."footer_columns" drop column "_locale";

alter table "public"."footer_columns_nav_items" drop column "_locale";

alter table "public"."footer_rels" drop column "locale";

alter table "public"."header_nav_items" drop column "_locale";

alter table "public"."header_rels" drop column "locale";

alter table "public"."pages_blocks_archive" drop column "_locale";

alter table "public"."pages_blocks_archive_stickers" drop column "_locale";

alter table "public"."pages_blocks_content" drop column "_locale";

alter table "public"."pages_blocks_content_columns" drop column "_locale";

alter table "public"."pages_blocks_content_stickers" drop column "_locale";

alter table "public"."pages_blocks_countdown" drop column "_locale";

alter table "public"."pages_blocks_countdown_stickers" drop column "_locale";

alter table "public"."pages_blocks_crew_list" drop column "_locale";

alter table "public"."pages_blocks_crew_list_members" drop column "_locale";

alter table "public"."pages_blocks_crew_list_stickers" drop column "_locale";

alter table "public"."pages_blocks_cta" drop column "_locale";

alter table "public"."pages_blocks_cta_links" drop column "_locale";

alter table "public"."pages_blocks_cta_stickers" drop column "_locale";

alter table "public"."pages_blocks_dashboard" drop column "_locale";

alter table "public"."pages_blocks_dashboard_features" drop column "_locale";

alter table "public"."pages_blocks_dashboard_map_places" drop column "_locale";

alter table "public"."pages_blocks_dashboard_map_places_lines" drop column "_locale";

alter table "public"."pages_blocks_dashboard_stickers" drop column "_locale";

alter table "public"."pages_blocks_event_banner" drop column "_locale";

alter table "public"."pages_blocks_event_banner_stickers" drop column "_locale";

alter table "public"."pages_blocks_faq" drop column "_locale";

alter table "public"."pages_blocks_faq_questions" drop column "_locale";

alter table "public"."pages_blocks_faq_stickers" drop column "_locale";

alter table "public"."pages_blocks_features" drop column "_locale";

alter table "public"."pages_blocks_features_features" drop column "_locale";

alter table "public"."pages_blocks_features_stickers" drop column "_locale";

alter table "public"."pages_blocks_form_block" drop column "_locale";

alter table "public"."pages_blocks_form_block_stickers" drop column "_locale";

alter table "public"."pages_blocks_gallery" drop column "_locale";

alter table "public"."pages_blocks_gallery_images" drop column "_locale";

alter table "public"."pages_blocks_gallery_stickers" drop column "_locale";

alter table "public"."pages_blocks_marquee" drop column "_locale";

alter table "public"."pages_blocks_marquee_items" drop column "_locale";

alter table "public"."pages_blocks_marquee_stickers" drop column "_locale";

alter table "public"."pages_blocks_media_block" drop column "_locale";

alter table "public"."pages_blocks_media_block_stickers" drop column "_locale";

alter table "public"."pages_blocks_posts_archive" drop column "_locale";

alter table "public"."pages_blocks_posts_archive_stickers" drop column "_locale";

alter table "public"."pages_blocks_pricing" drop column "_locale";

alter table "public"."pages_blocks_pricing_hotel_card_details" drop column "_locale";

alter table "public"."pages_blocks_pricing_plans" drop column "_locale";

alter table "public"."pages_blocks_pricing_rows" drop column "_locale";

alter table "public"."pages_blocks_pricing_rows_checks" drop column "_locale";

alter table "public"."pages_blocks_pricing_stickers" drop column "_locale";

alter table "public"."pages_blocks_recommendations" drop column "_locale";

alter table "public"."pages_blocks_recommendations_organizations" drop column "_locale";

alter table "public"."pages_blocks_recommendations_stickers" drop column "_locale";

alter table "public"."pages_blocks_schedule" drop column "_locale";

alter table "public"."pages_blocks_schedule_stickers" drop column "_locale";

alter table "public"."pages_blocks_social" drop column "_locale";

alter table "public"."pages_blocks_social_links" drop column "_locale";

alter table "public"."pages_blocks_social_stickers" drop column "_locale";

alter table "public"."pages_hero_home_art_tags" drop column "_locale";

alter table "public"."pages_hero_links" drop column "_locale";

alter table "public"."pages_hero_meta" drop column "_locale";

alter table "public"."pages_hero_stats" drop column "_locale";

alter table "public"."pages_hero_stickers" drop column "_locale";

alter table "public"."pages_rels" drop column "locale";

alter table "public"."search_categories" drop column "_locale";

drop sequence if exists "public"."_pages_v_locales_id_seq";

drop sequence if exists "public"."_posts_v_locales_id_seq";

drop sequence if exists "public"."categories_locales_id_seq";

drop sequence if exists "public"."footer_locales_id_seq";

drop sequence if exists "public"."footer_social_links_locales_id_seq";

drop sequence if exists "public"."forms_blocks_checkbox_locales_id_seq";

drop sequence if exists "public"."forms_blocks_country_locales_id_seq";

drop sequence if exists "public"."forms_blocks_email_locales_id_seq";

drop sequence if exists "public"."forms_blocks_message_locales_id_seq";

drop sequence if exists "public"."forms_blocks_number_locales_id_seq";

drop sequence if exists "public"."forms_blocks_select_locales_id_seq";

drop sequence if exists "public"."forms_blocks_select_options_locales_id_seq";

drop sequence if exists "public"."forms_blocks_state_locales_id_seq";

drop sequence if exists "public"."forms_blocks_text_locales_id_seq";

drop sequence if exists "public"."forms_blocks_textarea_locales_id_seq";

drop sequence if exists "public"."forms_emails_locales_id_seq";

drop sequence if exists "public"."forms_locales_id_seq";

drop sequence if exists "public"."header_locales_id_seq";

drop sequence if exists "public"."media_locales_id_seq";

drop sequence if exists "public"."pages_locales_id_seq";

drop sequence if exists "public"."posts_locales_id_seq";

drop sequence if exists "public"."search_locales_id_seq";

drop sequence if exists "public"."seasons_locales_id_seq";

drop type "public"."_locales";

drop type "public"."enum__pages_v_published_locale";

drop type "public"."enum__posts_v_published_locale";

CREATE INDEX _pages_v_rels_categories_id_idx ON public._pages_v_rels USING btree (categories_id);

CREATE INDEX _pages_v_rels_pages_id_idx ON public._pages_v_rels USING btree (pages_id);

CREATE INDEX _pages_v_rels_posts_id_idx ON public._pages_v_rels USING btree (posts_id);

CREATE INDEX _pages_v_version_hero_home_art_version_hero_home_art_ima_idx ON public._pages_v USING btree (version_hero_home_art_image_id);

CREATE INDEX _pages_v_version_hero_version_hero_media_idx ON public._pages_v USING btree (version_hero_media_id);

CREATE INDEX _pages_v_version_hero_version_hero_title_media_idx ON public._pages_v USING btree (version_hero_title_media_id);

CREATE INDEX _pages_v_version_meta_version_meta_image_idx ON public._pages_v USING btree (version_meta_image_id);

CREATE INDEX _pages_v_version_version_slug_idx ON public._pages_v USING btree (version_slug);

CREATE INDEX _posts_v_version_meta_version_meta_image_idx ON public._posts_v USING btree (version_meta_image_id);

CREATE INDEX _posts_v_version_version_slug_idx ON public._posts_v USING btree (version_slug);

CREATE INDEX footer_rels_pages_id_idx ON public.footer_rels USING btree (pages_id);

CREATE INDEX footer_rels_posts_id_idx ON public.footer_rels USING btree (posts_id);

CREATE INDEX header_rels_pages_id_idx ON public.header_rels USING btree (pages_id);

CREATE INDEX header_rels_posts_id_idx ON public.header_rels USING btree (posts_id);

CREATE INDEX pages_hero_hero_media_idx ON public.pages USING btree (hero_media_id);

CREATE INDEX pages_hero_hero_title_media_idx ON public.pages USING btree (hero_title_media_id);

CREATE INDEX pages_hero_home_art_hero_home_art_image_idx ON public.pages USING btree (hero_home_art_image_id);

CREATE INDEX pages_meta_meta_image_idx ON public.pages USING btree (meta_image_id);

CREATE INDEX pages_rels_categories_id_idx ON public.pages_rels USING btree (categories_id);

CREATE INDEX pages_rels_pages_id_idx ON public.pages_rels USING btree (pages_id);

CREATE INDEX pages_rels_posts_id_idx ON public.pages_rels USING btree (posts_id);

CREATE UNIQUE INDEX pages_slug_idx ON public.pages USING btree (slug);

CREATE INDEX posts_meta_meta_image_idx ON public.posts USING btree (meta_image_id);

CREATE UNIQUE INDEX posts_slug_idx ON public.posts USING btree (slug);

CREATE INDEX search_meta_meta_image_idx ON public.search USING btree (meta_image_id);

CREATE INDEX search_slug_idx ON public.search USING btree (slug);

alter table "public"."_pages_v" add constraint "_pages_v_version_hero_home_art_image_id_media_id_fk" FOREIGN KEY (version_hero_home_art_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v" validate constraint "_pages_v_version_hero_home_art_image_id_media_id_fk";

alter table "public"."_pages_v" add constraint "_pages_v_version_hero_media_id_media_id_fk" FOREIGN KEY (version_hero_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v" validate constraint "_pages_v_version_hero_media_id_media_id_fk";

alter table "public"."_pages_v" add constraint "_pages_v_version_hero_title_media_id_media_id_fk" FOREIGN KEY (version_hero_title_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v" validate constraint "_pages_v_version_hero_title_media_id_media_id_fk";

alter table "public"."_pages_v" add constraint "_pages_v_version_meta_image_id_media_id_fk" FOREIGN KEY (version_meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v" validate constraint "_pages_v_version_meta_image_id_media_id_fk";

alter table "public"."_posts_v" add constraint "_posts_v_version_meta_image_id_media_id_fk" FOREIGN KEY (version_meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_posts_v" validate constraint "_posts_v_version_meta_image_id_media_id_fk";

alter table "public"."pages" add constraint "pages_hero_home_art_image_id_media_id_fk" FOREIGN KEY (hero_home_art_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages" validate constraint "pages_hero_home_art_image_id_media_id_fk";

alter table "public"."pages" add constraint "pages_hero_media_id_media_id_fk" FOREIGN KEY (hero_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages" validate constraint "pages_hero_media_id_media_id_fk";

alter table "public"."pages" add constraint "pages_hero_title_media_id_media_id_fk" FOREIGN KEY (hero_title_media_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages" validate constraint "pages_hero_title_media_id_media_id_fk";

alter table "public"."pages" add constraint "pages_meta_image_id_media_id_fk" FOREIGN KEY (meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages" validate constraint "pages_meta_image_id_media_id_fk";

alter table "public"."posts" add constraint "posts_meta_image_id_media_id_fk" FOREIGN KEY (meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."posts" validate constraint "posts_meta_image_id_media_id_fk";

alter table "public"."search" add constraint "search_meta_image_id_media_id_fk" FOREIGN KEY (meta_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."search" validate constraint "search_meta_image_id_media_id_fk";
`))
}
