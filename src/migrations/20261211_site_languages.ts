import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Site settings → Języki: languages enabled on the public site (hasMany select).
 * Existing sites keep every language enabled.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
create type "public"."enum_site_settings_site_languages" as enum ('pl', 'en');

create sequence "public"."site_settings_site_languages_id_seq";

create table "public"."site_settings_site_languages" (
    "order" integer not null,
    "parent_id" integer not null,
    "value" enum_site_settings_site_languages,
    "id" integer not null default nextval('site_settings_site_languages_id_seq'::regclass)
);


alter sequence "public"."site_settings_site_languages_id_seq" owned by "public"."site_settings_site_languages"."id";

CREATE INDEX site_settings_site_languages_order_idx ON public.site_settings_site_languages USING btree ("order");

CREATE INDEX site_settings_site_languages_parent_idx ON public.site_settings_site_languages USING btree (parent_id);

CREATE UNIQUE INDEX site_settings_site_languages_pkey ON public.site_settings_site_languages USING btree (id);

alter table "public"."site_settings_site_languages" add constraint "site_settings_site_languages_pkey" PRIMARY KEY using index "site_settings_site_languages_pkey";

alter table "public"."site_settings_site_languages" add constraint "site_settings_site_languages_parent_fk" FOREIGN KEY (parent_id) REFERENCES site_settings(id) ON DELETE CASCADE not valid;

alter table "public"."site_settings_site_languages" validate constraint "site_settings_site_languages_parent_fk";

-- Keep the current behaviour: every language enabled.
insert into "public"."site_settings_site_languages" ("order", "parent_id", "value")
  select v.ord, s."id", v.code::enum_site_settings_site_languages
  from "public"."site_settings" s cross join (values (1, 'pl'), (2, 'en')) as v(ord, code);
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
alter table "public"."site_settings_site_languages" drop constraint "site_settings_site_languages_parent_fk";

alter table "public"."site_settings_site_languages" drop constraint "site_settings_site_languages_pkey";

drop index if exists "public"."site_settings_site_languages_order_idx";

drop index if exists "public"."site_settings_site_languages_parent_idx";

drop index if exists "public"."site_settings_site_languages_pkey";

drop table "public"."site_settings_site_languages";

drop sequence if exists "public"."site_settings_site_languages_id_seq";

drop type "public"."enum_site_settings_site_languages";
`))
}
