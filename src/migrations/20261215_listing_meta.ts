import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Site settings → Wpisy i wyszukiwarka: localized meta title, description and image for the post
 * list (/posts) and search (/search).
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
alter table "public"."site_settings_locales"
  add column if not exists "posts_meta_title" character varying,
  add column if not exists "posts_meta_description" character varying,
  add column if not exists "posts_meta_image_id" integer,
  add column if not exists "search_meta_title" character varying,
  add column if not exists "search_meta_description" character varying,
  add column if not exists "search_meta_image_id" integer;

create index if not exists site_settings_posts_meta_posts_meta_image_idx on public.site_settings_locales using btree (posts_meta_image_id);
create index if not exists site_settings_search_meta_search_meta_image_idx on public.site_settings_locales using btree (search_meta_image_id);

alter table "public"."site_settings_locales" add constraint "site_settings_locales_posts_meta_image_id_media_id_fk" foreign key (posts_meta_image_id) references media(id) on delete set null;
alter table "public"."site_settings_locales" add constraint "site_settings_locales_search_meta_image_id_media_id_fk" foreign key (search_meta_image_id) references media(id) on delete set null;
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
alter table "public"."site_settings_locales"
  drop column if exists "posts_meta_title",
  drop column if exists "posts_meta_description",
  drop column if exists "posts_meta_image_id",
  drop column if exists "search_meta_title",
  drop column if exists "search_meta_description",
  drop column if exists "search_meta_image_id";
`))
}
