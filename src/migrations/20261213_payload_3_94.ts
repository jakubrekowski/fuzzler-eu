import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Payload 3.84 → 3.94 schema changes:
 * - 3.90 security release: `users.reset_password_requested_at` (forgot-password throttling).
 * - Drizzle now indexes `_parent_id` on every `*_locales` table.
 * Payload's push schema also renames three version-block FKs (new identifier truncation); that
 * is cosmetic and production already uses its own names for them, so it is skipped here.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
alter table "public"."users" add column if not exists "reset_password_requested_at" timestamp(3) with time zone;

create index if not exists "_pages_v_locales_parent_id_idx" on "public"."_pages_v_locales" using btree ("_parent_id");
create index if not exists "_posts_v_locales_parent_id_idx" on "public"."_posts_v_locales" using btree ("_parent_id");
create index if not exists "categories_locales_parent_id_idx" on "public"."categories_locales" using btree ("_parent_id");
create index if not exists "footer_locales_parent_id_idx" on "public"."footer_locales" using btree ("_parent_id");
create index if not exists "footer_social_links_locales_parent_id_idx" on "public"."footer_social_links_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_checkbox_locales_parent_id_idx" on "public"."forms_blocks_checkbox_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_country_locales_parent_id_idx" on "public"."forms_blocks_country_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_email_locales_parent_id_idx" on "public"."forms_blocks_email_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_message_locales_parent_id_idx" on "public"."forms_blocks_message_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_number_locales_parent_id_idx" on "public"."forms_blocks_number_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_select_locales_parent_id_idx" on "public"."forms_blocks_select_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_select_options_locales_parent_id_idx" on "public"."forms_blocks_select_options_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_state_locales_parent_id_idx" on "public"."forms_blocks_state_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_text_locales_parent_id_idx" on "public"."forms_blocks_text_locales" using btree ("_parent_id");
create index if not exists "forms_blocks_textarea_locales_parent_id_idx" on "public"."forms_blocks_textarea_locales" using btree ("_parent_id");
create index if not exists "forms_emails_locales_parent_id_idx" on "public"."forms_emails_locales" using btree ("_parent_id");
create index if not exists "forms_locales_parent_id_idx" on "public"."forms_locales" using btree ("_parent_id");
create index if not exists "header_locales_parent_id_idx" on "public"."header_locales" using btree ("_parent_id");
create index if not exists "media_locales_parent_id_idx" on "public"."media_locales" using btree ("_parent_id");
create index if not exists "pages_locales_parent_id_idx" on "public"."pages_locales" using btree ("_parent_id");
create index if not exists "posts_locales_parent_id_idx" on "public"."posts_locales" using btree ("_parent_id");
create index if not exists "search_locales_parent_id_idx" on "public"."search_locales" using btree ("_parent_id");
create index if not exists "seasons_locales_parent_id_idx" on "public"."seasons_locales" using btree ("_parent_id");
create index if not exists "site_settings_locales_parent_id_idx" on "public"."site_settings_locales" using btree ("_parent_id");
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
drop index if exists "public"."_pages_v_locales_parent_id_idx";
drop index if exists "public"."_posts_v_locales_parent_id_idx";
drop index if exists "public"."categories_locales_parent_id_idx";
drop index if exists "public"."footer_locales_parent_id_idx";
drop index if exists "public"."footer_social_links_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_checkbox_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_country_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_email_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_message_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_number_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_select_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_select_options_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_state_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_text_locales_parent_id_idx";
drop index if exists "public"."forms_blocks_textarea_locales_parent_id_idx";
drop index if exists "public"."forms_emails_locales_parent_id_idx";
drop index if exists "public"."forms_locales_parent_id_idx";
drop index if exists "public"."header_locales_parent_id_idx";
drop index if exists "public"."media_locales_parent_id_idx";
drop index if exists "public"."pages_locales_parent_id_idx";
drop index if exists "public"."posts_locales_parent_id_idx";
drop index if exists "public"."search_locales_parent_id_idx";
drop index if exists "public"."seasons_locales_parent_id_idx";
drop index if exists "public"."site_settings_locales_parent_id_idx";

alter table "public"."users" drop column if exists "reset_password_requested_at";
`))
}
