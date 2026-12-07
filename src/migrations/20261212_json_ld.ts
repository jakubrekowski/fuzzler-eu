import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * schema.org JSON-LD configurator:
 * - Site settings → "Dane strukturalne": organization, website and the main event
 *   (localized names in the new `site_settings_locales`, selected pages in `site_settings_rels`).
 * - Pages / posts → "Schema" tab (`json_ld_*` columns, page event offers, localized custom JSON-LD).
 * Additive only: no existing column changes. Generated with migra from a dev-push schema diff.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
create type "public"."enum__pages_v_version_json_ld_event_attendance_mode" as enum ('Offline', 'Online', 'Mixed');

create type "public"."enum__pages_v_version_json_ld_event_event_status" as enum ('EventScheduled', 'EventPostponed', 'EventRescheduled', 'EventMovedOnline', 'EventCancelled');

create type "public"."enum__pages_v_version_json_ld_event_mode" as enum ('inherit', 'site', 'custom', 'none');

create type "public"."enum__pages_v_version_json_ld_event_offers_availability" as enum ('InStock', 'LimitedAvailability', 'PreOrder', 'SoldOut');

create type "public"."enum__pages_v_version_json_ld_event_type" as enum ('Event', 'SocialEvent', 'Festival', 'ExhibitionEvent', 'EducationEvent');

create type "public"."enum__pages_v_version_json_ld_page_type" as enum ('WebPage', 'AboutPage', 'ContactPage', 'CollectionPage', 'ItemPage');

create type "public"."enum__posts_v_version_json_ld_article_type" as enum ('BlogPosting', 'NewsArticle', 'Article');

create type "public"."enum_pages_json_ld_event_attendance_mode" as enum ('Offline', 'Online', 'Mixed');

create type "public"."enum_pages_json_ld_event_event_status" as enum ('EventScheduled', 'EventPostponed', 'EventRescheduled', 'EventMovedOnline', 'EventCancelled');

create type "public"."enum_pages_json_ld_event_mode" as enum ('inherit', 'site', 'custom', 'none');

create type "public"."enum_pages_json_ld_event_offers_availability" as enum ('InStock', 'LimitedAvailability', 'PreOrder', 'SoldOut');

create type "public"."enum_pages_json_ld_event_type" as enum ('Event', 'SocialEvent', 'Festival', 'ExhibitionEvent', 'EducationEvent');

create type "public"."enum_pages_json_ld_page_type" as enum ('WebPage', 'AboutPage', 'ContactPage', 'CollectionPage', 'ItemPage');

create type "public"."enum_posts_json_ld_article_type" as enum ('BlogPosting', 'NewsArticle', 'Article');

create type "public"."enum_site_settings_json_ld_event_attach_to" as enum ('home', 'allPages', 'selected');

create type "public"."enum_site_settings_json_ld_event_attendance_mode" as enum ('Offline', 'Online', 'Mixed');

create type "public"."enum_site_settings_json_ld_event_event_status" as enum ('EventScheduled', 'EventPostponed', 'EventRescheduled', 'EventMovedOnline', 'EventCancelled');

create type "public"."enum_site_settings_json_ld_event_offers_availability" as enum ('InStock', 'LimitedAvailability', 'PreOrder', 'SoldOut');

create type "public"."enum_site_settings_json_ld_event_type" as enum ('Event', 'SocialEvent', 'Festival', 'ExhibitionEvent', 'EducationEvent');

create type "public"."enum_site_settings_json_ld_organization_type" as enum ('Organization', 'NGO', 'Corporation');

create sequence "public"."_pages_v_version_json_ld_event_offers_id_seq";

create sequence "public"."site_settings_locales_id_seq";

create sequence "public"."site_settings_rels_id_seq";

create table "public"."_pages_v_version_json_ld_event_offers" (
    "_order" integer not null,
    "_parent_id" integer not null,
    "id" integer not null default nextval('_pages_v_version_json_ld_event_offers_id_seq'::regclass),
    "name" character varying,
    "price" numeric,
    "price_currency" character varying default 'PLN'::character varying,
    "availability" enum__pages_v_version_json_ld_event_offers_availability default 'InStock'::enum__pages_v_version_json_ld_event_offers_availability,
    "valid_from" timestamp(3) with time zone,
    "url" character varying,
    "_uuid" character varying
);

create table "public"."pages_json_ld_event_offers" (
    "_order" integer not null,
    "_parent_id" integer not null,
    "id" character varying not null,
    "name" character varying,
    "price" numeric,
    "price_currency" character varying default 'PLN'::character varying,
    "availability" enum_pages_json_ld_event_offers_availability default 'InStock'::enum_pages_json_ld_event_offers_availability,
    "valid_from" timestamp(3) with time zone,
    "url" character varying
);

create table "public"."site_settings_json_ld_event_offers" (
    "_order" integer not null,
    "_parent_id" integer not null,
    "id" character varying not null,
    "name" character varying,
    "price" numeric,
    "price_currency" character varying default 'PLN'::character varying,
    "availability" enum_site_settings_json_ld_event_offers_availability default 'InStock'::enum_site_settings_json_ld_event_offers_availability,
    "valid_from" timestamp(3) with time zone,
    "url" character varying
);

create table "public"."site_settings_json_ld_organization_same_as" (
    "_order" integer not null,
    "_parent_id" integer not null,
    "id" character varying not null,
    "url" character varying not null
);

create table "public"."site_settings_locales" (
    "json_ld_organization_description" character varying,
    "json_ld_event_name" character varying,
    "json_ld_event_description" character varying,
    "id" integer not null default nextval('site_settings_locales_id_seq'::regclass),
    "_locale" _locales not null,
    "_parent_id" integer not null
);

create table "public"."site_settings_rels" (
    "id" integer not null default nextval('site_settings_rels_id_seq'::regclass),
    "order" integer,
    "parent_id" integer not null,
    "path" character varying not null,
    "pages_id" integer
);

alter table "public"."_pages_v" add column "version_json_ld_breadcrumbs" boolean default true;

alter table "public"."_pages_v" add column "version_json_ld_disabled" boolean default false;

alter table "public"."_pages_v" add column "version_json_ld_event_attendance_mode" enum__pages_v_version_json_ld_event_attendance_mode default 'Offline'::enum__pages_v_version_json_ld_event_attendance_mode;

alter table "public"."_pages_v" add column "version_json_ld_event_end_date" timestamp(3) with time zone;

alter table "public"."_pages_v" add column "version_json_ld_event_event_status" enum__pages_v_version_json_ld_event_event_status default 'EventScheduled'::enum__pages_v_version_json_ld_event_event_status;

alter table "public"."_pages_v" add column "version_json_ld_event_image_id" integer;

alter table "public"."_pages_v" add column "version_json_ld_event_location_address_country" character varying default 'PL'::character varying;

alter table "public"."_pages_v" add column "version_json_ld_event_location_address_locality" character varying;

alter table "public"."_pages_v" add column "version_json_ld_event_location_address_region" character varying;

alter table "public"."_pages_v" add column "version_json_ld_event_location_name" character varying;

alter table "public"."_pages_v" add column "version_json_ld_event_location_postal_code" character varying;

alter table "public"."_pages_v" add column "version_json_ld_event_location_street_address" character varying;

alter table "public"."_pages_v" add column "version_json_ld_event_location_url" character varying;

alter table "public"."_pages_v" add column "version_json_ld_event_mode" enum__pages_v_version_json_ld_event_mode default 'inherit'::enum__pages_v_version_json_ld_event_mode;

alter table "public"."_pages_v" add column "version_json_ld_event_start_date" timestamp(3) with time zone;

alter table "public"."_pages_v" add column "version_json_ld_event_type" enum__pages_v_version_json_ld_event_type default 'SocialEvent'::enum__pages_v_version_json_ld_event_type;

alter table "public"."_pages_v" add column "version_json_ld_page_type" enum__pages_v_version_json_ld_page_type default 'WebPage'::enum__pages_v_version_json_ld_page_type;

alter table "public"."_pages_v_locales" add column "version_json_ld_custom" jsonb;

alter table "public"."_pages_v_locales" add column "version_json_ld_event_description" character varying;

alter table "public"."_pages_v_locales" add column "version_json_ld_event_name" character varying;

alter table "public"."_posts_v" add column "version_json_ld_article_type" enum__posts_v_version_json_ld_article_type default 'BlogPosting'::enum__posts_v_version_json_ld_article_type;

alter table "public"."_posts_v" add column "version_json_ld_breadcrumbs" boolean default true;

alter table "public"."_posts_v" add column "version_json_ld_disabled" boolean default false;

alter table "public"."_posts_v_locales" add column "version_json_ld_custom" jsonb;

alter table "public"."pages" add column "json_ld_breadcrumbs" boolean default true;

alter table "public"."pages" add column "json_ld_disabled" boolean default false;

alter table "public"."pages" add column "json_ld_event_attendance_mode" enum_pages_json_ld_event_attendance_mode default 'Offline'::enum_pages_json_ld_event_attendance_mode;

alter table "public"."pages" add column "json_ld_event_end_date" timestamp(3) with time zone;

alter table "public"."pages" add column "json_ld_event_event_status" enum_pages_json_ld_event_event_status default 'EventScheduled'::enum_pages_json_ld_event_event_status;

alter table "public"."pages" add column "json_ld_event_image_id" integer;

alter table "public"."pages" add column "json_ld_event_location_address_country" character varying default 'PL'::character varying;

alter table "public"."pages" add column "json_ld_event_location_address_locality" character varying;

alter table "public"."pages" add column "json_ld_event_location_address_region" character varying;

alter table "public"."pages" add column "json_ld_event_location_name" character varying;

alter table "public"."pages" add column "json_ld_event_location_postal_code" character varying;

alter table "public"."pages" add column "json_ld_event_location_street_address" character varying;

alter table "public"."pages" add column "json_ld_event_location_url" character varying;

alter table "public"."pages" add column "json_ld_event_mode" enum_pages_json_ld_event_mode default 'inherit'::enum_pages_json_ld_event_mode;

alter table "public"."pages" add column "json_ld_event_start_date" timestamp(3) with time zone;

alter table "public"."pages" add column "json_ld_event_type" enum_pages_json_ld_event_type default 'SocialEvent'::enum_pages_json_ld_event_type;

alter table "public"."pages" add column "json_ld_page_type" enum_pages_json_ld_page_type default 'WebPage'::enum_pages_json_ld_page_type;

alter table "public"."pages_locales" add column "json_ld_custom" jsonb;

alter table "public"."pages_locales" add column "json_ld_event_description" character varying;

alter table "public"."pages_locales" add column "json_ld_event_name" character varying;

alter table "public"."posts" add column "json_ld_article_type" enum_posts_json_ld_article_type default 'BlogPosting'::enum_posts_json_ld_article_type;

alter table "public"."posts" add column "json_ld_breadcrumbs" boolean default true;

alter table "public"."posts" add column "json_ld_disabled" boolean default false;

alter table "public"."posts_locales" add column "json_ld_custom" jsonb;

alter table "public"."site_settings" add column "json_ld_event_attach_to" enum_site_settings_json_ld_event_attach_to default 'home'::enum_site_settings_json_ld_event_attach_to;

alter table "public"."site_settings" add column "json_ld_event_attendance_mode" enum_site_settings_json_ld_event_attendance_mode default 'Offline'::enum_site_settings_json_ld_event_attendance_mode;

alter table "public"."site_settings" add column "json_ld_event_enabled" boolean default false;

alter table "public"."site_settings" add column "json_ld_event_end_date" timestamp(3) with time zone;

alter table "public"."site_settings" add column "json_ld_event_event_status" enum_site_settings_json_ld_event_event_status default 'EventScheduled'::enum_site_settings_json_ld_event_event_status;

alter table "public"."site_settings" add column "json_ld_event_image_id" integer;

alter table "public"."site_settings" add column "json_ld_event_location_address_country" character varying default 'PL'::character varying;

alter table "public"."site_settings" add column "json_ld_event_location_address_locality" character varying;

alter table "public"."site_settings" add column "json_ld_event_location_address_region" character varying;

alter table "public"."site_settings" add column "json_ld_event_location_name" character varying;

alter table "public"."site_settings" add column "json_ld_event_location_postal_code" character varying;

alter table "public"."site_settings" add column "json_ld_event_location_street_address" character varying;

alter table "public"."site_settings" add column "json_ld_event_location_url" character varying;

alter table "public"."site_settings" add column "json_ld_event_start_date" timestamp(3) with time zone;

alter table "public"."site_settings" add column "json_ld_event_type" enum_site_settings_json_ld_event_type default 'SocialEvent'::enum_site_settings_json_ld_event_type;

alter table "public"."site_settings" add column "json_ld_organization_address_address_country" character varying default 'PL'::character varying;

alter table "public"."site_settings" add column "json_ld_organization_address_address_locality" character varying;

alter table "public"."site_settings" add column "json_ld_organization_address_address_region" character varying;

alter table "public"."site_settings" add column "json_ld_organization_address_postal_code" character varying;

alter table "public"."site_settings" add column "json_ld_organization_address_street_address" character varying;

alter table "public"."site_settings" add column "json_ld_organization_email" character varying;

alter table "public"."site_settings" add column "json_ld_organization_founding_date" character varying;

alter table "public"."site_settings" add column "json_ld_organization_legal_name" character varying;

alter table "public"."site_settings" add column "json_ld_organization_logo_id" integer;

alter table "public"."site_settings" add column "json_ld_organization_name" character varying default 'Fuzzler'::character varying;

alter table "public"."site_settings" add column "json_ld_organization_telephone" character varying;

alter table "public"."site_settings" add column "json_ld_organization_type" enum_site_settings_json_ld_organization_type default 'Organization'::enum_site_settings_json_ld_organization_type;

alter table "public"."site_settings" add column "json_ld_organization_use_footer_socials" boolean default true;

alter table "public"."site_settings" add column "json_ld_website_alternate_name" character varying;

alter table "public"."site_settings" add column "json_ld_website_name" character varying default 'Fuzzler'::character varying;

alter table "public"."site_settings" add column "json_ld_website_search_action" boolean default true;

alter sequence "public"."_pages_v_version_json_ld_event_offers_id_seq" owned by "public"."_pages_v_version_json_ld_event_offers"."id";

alter sequence "public"."site_settings_locales_id_seq" owned by "public"."site_settings_locales"."id";

alter sequence "public"."site_settings_rels_id_seq" owned by "public"."site_settings_rels"."id";

CREATE INDEX _pages_v_version_json_ld_event_offers_order_idx ON public._pages_v_version_json_ld_event_offers USING btree (_order);

CREATE INDEX _pages_v_version_json_ld_event_offers_parent_id_idx ON public._pages_v_version_json_ld_event_offers USING btree (_parent_id);

CREATE UNIQUE INDEX _pages_v_version_json_ld_event_offers_pkey ON public._pages_v_version_json_ld_event_offers USING btree (id);

CREATE INDEX _pages_v_version_json_ld_event_version_json_ld_event_ima_idx ON public._pages_v USING btree (version_json_ld_event_image_id);

CREATE INDEX pages_json_ld_event_json_ld_event_image_idx ON public.pages USING btree (json_ld_event_image_id);

CREATE INDEX pages_json_ld_event_offers_order_idx ON public.pages_json_ld_event_offers USING btree (_order);

CREATE INDEX pages_json_ld_event_offers_parent_id_idx ON public.pages_json_ld_event_offers USING btree (_parent_id);

CREATE UNIQUE INDEX pages_json_ld_event_offers_pkey ON public.pages_json_ld_event_offers USING btree (id);

CREATE INDEX site_settings_json_ld_event_json_ld_event_image_idx ON public.site_settings USING btree (json_ld_event_image_id);

CREATE INDEX site_settings_json_ld_event_offers_order_idx ON public.site_settings_json_ld_event_offers USING btree (_order);

CREATE INDEX site_settings_json_ld_event_offers_parent_id_idx ON public.site_settings_json_ld_event_offers USING btree (_parent_id);

CREATE UNIQUE INDEX site_settings_json_ld_event_offers_pkey ON public.site_settings_json_ld_event_offers USING btree (id);

CREATE INDEX site_settings_json_ld_organization_json_ld_organization__idx ON public.site_settings USING btree (json_ld_organization_logo_id);

CREATE INDEX site_settings_json_ld_organization_same_as_order_idx ON public.site_settings_json_ld_organization_same_as USING btree (_order);

CREATE INDEX site_settings_json_ld_organization_same_as_parent_id_idx ON public.site_settings_json_ld_organization_same_as USING btree (_parent_id);

CREATE UNIQUE INDEX site_settings_json_ld_organization_same_as_pkey ON public.site_settings_json_ld_organization_same_as USING btree (id);

CREATE UNIQUE INDEX site_settings_locales_locale_parent_id_unique ON public.site_settings_locales USING btree (_locale, _parent_id);

CREATE UNIQUE INDEX site_settings_locales_pkey ON public.site_settings_locales USING btree (id);

CREATE INDEX site_settings_rels_order_idx ON public.site_settings_rels USING btree ("order");

CREATE INDEX site_settings_rels_pages_id_idx ON public.site_settings_rels USING btree (pages_id);

CREATE INDEX site_settings_rels_parent_idx ON public.site_settings_rels USING btree (parent_id);

CREATE INDEX site_settings_rels_path_idx ON public.site_settings_rels USING btree (path);

CREATE UNIQUE INDEX site_settings_rels_pkey ON public.site_settings_rels USING btree (id);

alter table "public"."_pages_v_version_json_ld_event_offers" add constraint "_pages_v_version_json_ld_event_offers_pkey" PRIMARY KEY using index "_pages_v_version_json_ld_event_offers_pkey";

alter table "public"."pages_json_ld_event_offers" add constraint "pages_json_ld_event_offers_pkey" PRIMARY KEY using index "pages_json_ld_event_offers_pkey";

alter table "public"."site_settings_json_ld_event_offers" add constraint "site_settings_json_ld_event_offers_pkey" PRIMARY KEY using index "site_settings_json_ld_event_offers_pkey";

alter table "public"."site_settings_json_ld_organization_same_as" add constraint "site_settings_json_ld_organization_same_as_pkey" PRIMARY KEY using index "site_settings_json_ld_organization_same_as_pkey";

alter table "public"."site_settings_locales" add constraint "site_settings_locales_pkey" PRIMARY KEY using index "site_settings_locales_pkey";

alter table "public"."site_settings_rels" add constraint "site_settings_rels_pkey" PRIMARY KEY using index "site_settings_rels_pkey";

alter table "public"."_pages_v" add constraint "_pages_v_version_json_ld_event_image_id_media_id_fk" FOREIGN KEY (version_json_ld_event_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."_pages_v" validate constraint "_pages_v_version_json_ld_event_image_id_media_id_fk";

alter table "public"."_pages_v_version_json_ld_event_offers" add constraint "_pages_v_version_json_ld_event_offers_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES _pages_v(id) ON DELETE CASCADE not valid;

alter table "public"."_pages_v_version_json_ld_event_offers" validate constraint "_pages_v_version_json_ld_event_offers_parent_id_fk";

alter table "public"."pages" add constraint "pages_json_ld_event_image_id_media_id_fk" FOREIGN KEY (json_ld_event_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."pages" validate constraint "pages_json_ld_event_image_id_media_id_fk";

alter table "public"."pages_json_ld_event_offers" add constraint "pages_json_ld_event_offers_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES pages(id) ON DELETE CASCADE not valid;

alter table "public"."pages_json_ld_event_offers" validate constraint "pages_json_ld_event_offers_parent_id_fk";

alter table "public"."site_settings" add constraint "site_settings_json_ld_event_image_id_media_id_fk" FOREIGN KEY (json_ld_event_image_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."site_settings" validate constraint "site_settings_json_ld_event_image_id_media_id_fk";

alter table "public"."site_settings" add constraint "site_settings_json_ld_organization_logo_id_media_id_fk" FOREIGN KEY (json_ld_organization_logo_id) REFERENCES media(id) ON DELETE SET NULL not valid;

alter table "public"."site_settings" validate constraint "site_settings_json_ld_organization_logo_id_media_id_fk";

alter table "public"."site_settings_json_ld_event_offers" add constraint "site_settings_json_ld_event_offers_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES site_settings(id) ON DELETE CASCADE not valid;

alter table "public"."site_settings_json_ld_event_offers" validate constraint "site_settings_json_ld_event_offers_parent_id_fk";

alter table "public"."site_settings_json_ld_organization_same_as" add constraint "site_settings_json_ld_organization_same_as_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES site_settings(id) ON DELETE CASCADE not valid;

alter table "public"."site_settings_json_ld_organization_same_as" validate constraint "site_settings_json_ld_organization_same_as_parent_id_fk";

alter table "public"."site_settings_locales" add constraint "site_settings_locales_parent_id_fk" FOREIGN KEY (_parent_id) REFERENCES site_settings(id) ON DELETE CASCADE not valid;

alter table "public"."site_settings_locales" validate constraint "site_settings_locales_parent_id_fk";

alter table "public"."site_settings_rels" add constraint "site_settings_rels_pages_fk" FOREIGN KEY (pages_id) REFERENCES pages(id) ON DELETE CASCADE not valid;

alter table "public"."site_settings_rels" validate constraint "site_settings_rels_pages_fk";

alter table "public"."site_settings_rels" add constraint "site_settings_rels_parent_fk" FOREIGN KEY (parent_id) REFERENCES site_settings(id) ON DELETE CASCADE not valid;

alter table "public"."site_settings_rels" validate constraint "site_settings_rels_parent_fk";
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
alter table "public"."_pages_v" drop constraint "_pages_v_version_json_ld_event_image_id_media_id_fk";

alter table "public"."_pages_v_version_json_ld_event_offers" drop constraint "_pages_v_version_json_ld_event_offers_parent_id_fk";

alter table "public"."pages" drop constraint "pages_json_ld_event_image_id_media_id_fk";

alter table "public"."pages_json_ld_event_offers" drop constraint "pages_json_ld_event_offers_parent_id_fk";

alter table "public"."site_settings" drop constraint "site_settings_json_ld_event_image_id_media_id_fk";

alter table "public"."site_settings" drop constraint "site_settings_json_ld_organization_logo_id_media_id_fk";

alter table "public"."site_settings_json_ld_event_offers" drop constraint "site_settings_json_ld_event_offers_parent_id_fk";

alter table "public"."site_settings_json_ld_organization_same_as" drop constraint "site_settings_json_ld_organization_same_as_parent_id_fk";

alter table "public"."site_settings_locales" drop constraint "site_settings_locales_parent_id_fk";

alter table "public"."site_settings_rels" drop constraint "site_settings_rels_pages_fk";

alter table "public"."site_settings_rels" drop constraint "site_settings_rels_parent_fk";

alter table "public"."_pages_v_version_json_ld_event_offers" drop constraint "_pages_v_version_json_ld_event_offers_pkey";

alter table "public"."pages_json_ld_event_offers" drop constraint "pages_json_ld_event_offers_pkey";

alter table "public"."site_settings_json_ld_event_offers" drop constraint "site_settings_json_ld_event_offers_pkey";

alter table "public"."site_settings_json_ld_organization_same_as" drop constraint "site_settings_json_ld_organization_same_as_pkey";

alter table "public"."site_settings_locales" drop constraint "site_settings_locales_pkey";

alter table "public"."site_settings_rels" drop constraint "site_settings_rels_pkey";

drop index if exists "public"."_pages_v_version_json_ld_event_offers_order_idx";

drop index if exists "public"."_pages_v_version_json_ld_event_offers_parent_id_idx";

drop index if exists "public"."_pages_v_version_json_ld_event_offers_pkey";

drop index if exists "public"."_pages_v_version_json_ld_event_version_json_ld_event_ima_idx";

drop index if exists "public"."pages_json_ld_event_json_ld_event_image_idx";

drop index if exists "public"."pages_json_ld_event_offers_order_idx";

drop index if exists "public"."pages_json_ld_event_offers_parent_id_idx";

drop index if exists "public"."pages_json_ld_event_offers_pkey";

drop index if exists "public"."site_settings_json_ld_event_json_ld_event_image_idx";

drop index if exists "public"."site_settings_json_ld_event_offers_order_idx";

drop index if exists "public"."site_settings_json_ld_event_offers_parent_id_idx";

drop index if exists "public"."site_settings_json_ld_event_offers_pkey";

drop index if exists "public"."site_settings_json_ld_organization_json_ld_organization__idx";

drop index if exists "public"."site_settings_json_ld_organization_same_as_order_idx";

drop index if exists "public"."site_settings_json_ld_organization_same_as_parent_id_idx";

drop index if exists "public"."site_settings_json_ld_organization_same_as_pkey";

drop index if exists "public"."site_settings_locales_locale_parent_id_unique";

drop index if exists "public"."site_settings_locales_pkey";

drop index if exists "public"."site_settings_rels_order_idx";

drop index if exists "public"."site_settings_rels_pages_id_idx";

drop index if exists "public"."site_settings_rels_parent_idx";

drop index if exists "public"."site_settings_rels_path_idx";

drop index if exists "public"."site_settings_rels_pkey";

drop table "public"."_pages_v_version_json_ld_event_offers";

drop table "public"."pages_json_ld_event_offers";

drop table "public"."site_settings_json_ld_event_offers";

drop table "public"."site_settings_json_ld_organization_same_as";

drop table "public"."site_settings_locales";

drop table "public"."site_settings_rels";

alter table "public"."_pages_v" drop column "version_json_ld_breadcrumbs";

alter table "public"."_pages_v" drop column "version_json_ld_disabled";

alter table "public"."_pages_v" drop column "version_json_ld_event_attendance_mode";

alter table "public"."_pages_v" drop column "version_json_ld_event_end_date";

alter table "public"."_pages_v" drop column "version_json_ld_event_event_status";

alter table "public"."_pages_v" drop column "version_json_ld_event_image_id";

alter table "public"."_pages_v" drop column "version_json_ld_event_location_address_country";

alter table "public"."_pages_v" drop column "version_json_ld_event_location_address_locality";

alter table "public"."_pages_v" drop column "version_json_ld_event_location_address_region";

alter table "public"."_pages_v" drop column "version_json_ld_event_location_name";

alter table "public"."_pages_v" drop column "version_json_ld_event_location_postal_code";

alter table "public"."_pages_v" drop column "version_json_ld_event_location_street_address";

alter table "public"."_pages_v" drop column "version_json_ld_event_location_url";

alter table "public"."_pages_v" drop column "version_json_ld_event_mode";

alter table "public"."_pages_v" drop column "version_json_ld_event_start_date";

alter table "public"."_pages_v" drop column "version_json_ld_event_type";

alter table "public"."_pages_v" drop column "version_json_ld_page_type";

alter table "public"."_pages_v_locales" drop column "version_json_ld_custom";

alter table "public"."_pages_v_locales" drop column "version_json_ld_event_description";

alter table "public"."_pages_v_locales" drop column "version_json_ld_event_name";

alter table "public"."_posts_v" drop column "version_json_ld_article_type";

alter table "public"."_posts_v" drop column "version_json_ld_breadcrumbs";

alter table "public"."_posts_v" drop column "version_json_ld_disabled";

alter table "public"."_posts_v_locales" drop column "version_json_ld_custom";

alter table "public"."pages" drop column "json_ld_breadcrumbs";

alter table "public"."pages" drop column "json_ld_disabled";

alter table "public"."pages" drop column "json_ld_event_attendance_mode";

alter table "public"."pages" drop column "json_ld_event_end_date";

alter table "public"."pages" drop column "json_ld_event_event_status";

alter table "public"."pages" drop column "json_ld_event_image_id";

alter table "public"."pages" drop column "json_ld_event_location_address_country";

alter table "public"."pages" drop column "json_ld_event_location_address_locality";

alter table "public"."pages" drop column "json_ld_event_location_address_region";

alter table "public"."pages" drop column "json_ld_event_location_name";

alter table "public"."pages" drop column "json_ld_event_location_postal_code";

alter table "public"."pages" drop column "json_ld_event_location_street_address";

alter table "public"."pages" drop column "json_ld_event_location_url";

alter table "public"."pages" drop column "json_ld_event_mode";

alter table "public"."pages" drop column "json_ld_event_start_date";

alter table "public"."pages" drop column "json_ld_event_type";

alter table "public"."pages" drop column "json_ld_page_type";

alter table "public"."pages_locales" drop column "json_ld_custom";

alter table "public"."pages_locales" drop column "json_ld_event_description";

alter table "public"."pages_locales" drop column "json_ld_event_name";

alter table "public"."posts" drop column "json_ld_article_type";

alter table "public"."posts" drop column "json_ld_breadcrumbs";

alter table "public"."posts" drop column "json_ld_disabled";

alter table "public"."posts_locales" drop column "json_ld_custom";

alter table "public"."site_settings" drop column "json_ld_event_attach_to";

alter table "public"."site_settings" drop column "json_ld_event_attendance_mode";

alter table "public"."site_settings" drop column "json_ld_event_enabled";

alter table "public"."site_settings" drop column "json_ld_event_end_date";

alter table "public"."site_settings" drop column "json_ld_event_event_status";

alter table "public"."site_settings" drop column "json_ld_event_image_id";

alter table "public"."site_settings" drop column "json_ld_event_location_address_country";

alter table "public"."site_settings" drop column "json_ld_event_location_address_locality";

alter table "public"."site_settings" drop column "json_ld_event_location_address_region";

alter table "public"."site_settings" drop column "json_ld_event_location_name";

alter table "public"."site_settings" drop column "json_ld_event_location_postal_code";

alter table "public"."site_settings" drop column "json_ld_event_location_street_address";

alter table "public"."site_settings" drop column "json_ld_event_location_url";

alter table "public"."site_settings" drop column "json_ld_event_start_date";

alter table "public"."site_settings" drop column "json_ld_event_type";

alter table "public"."site_settings" drop column "json_ld_organization_address_address_country";

alter table "public"."site_settings" drop column "json_ld_organization_address_address_locality";

alter table "public"."site_settings" drop column "json_ld_organization_address_address_region";

alter table "public"."site_settings" drop column "json_ld_organization_address_postal_code";

alter table "public"."site_settings" drop column "json_ld_organization_address_street_address";

alter table "public"."site_settings" drop column "json_ld_organization_email";

alter table "public"."site_settings" drop column "json_ld_organization_founding_date";

alter table "public"."site_settings" drop column "json_ld_organization_legal_name";

alter table "public"."site_settings" drop column "json_ld_organization_logo_id";

alter table "public"."site_settings" drop column "json_ld_organization_name";

alter table "public"."site_settings" drop column "json_ld_organization_telephone";

alter table "public"."site_settings" drop column "json_ld_organization_type";

alter table "public"."site_settings" drop column "json_ld_organization_use_footer_socials";

alter table "public"."site_settings" drop column "json_ld_website_alternate_name";

alter table "public"."site_settings" drop column "json_ld_website_name";

alter table "public"."site_settings" drop column "json_ld_website_search_action";

drop sequence if exists "public"."_pages_v_version_json_ld_event_offers_id_seq";

drop sequence if exists "public"."site_settings_locales_id_seq";

drop sequence if exists "public"."site_settings_rels_id_seq";

drop type "public"."enum__pages_v_version_json_ld_event_attendance_mode";

drop type "public"."enum__pages_v_version_json_ld_event_event_status";

drop type "public"."enum__pages_v_version_json_ld_event_mode";

drop type "public"."enum__pages_v_version_json_ld_event_offers_availability";

drop type "public"."enum__pages_v_version_json_ld_event_type";

drop type "public"."enum__pages_v_version_json_ld_page_type";

drop type "public"."enum__posts_v_version_json_ld_article_type";

drop type "public"."enum_pages_json_ld_event_attendance_mode";

drop type "public"."enum_pages_json_ld_event_event_status";

drop type "public"."enum_pages_json_ld_event_mode";

drop type "public"."enum_pages_json_ld_event_offers_availability";

drop type "public"."enum_pages_json_ld_event_type";

drop type "public"."enum_pages_json_ld_page_type";

drop type "public"."enum_posts_json_ld_article_type";

drop type "public"."enum_site_settings_json_ld_event_attach_to";

drop type "public"."enum_site_settings_json_ld_event_attendance_mode";

drop type "public"."enum_site_settings_json_ld_event_event_status";

drop type "public"."enum_site_settings_json_ld_event_offers_availability";

drop type "public"."enum_site_settings_json_ld_event_type";

drop type "public"."enum_site_settings_json_ld_organization_type";
`))
}
