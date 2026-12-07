import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Payload 3.94 cloud storage: `_objectKey` on upload collections (folder of the stored object).
 * The GCS plugin is only enabled when `GCS_BUCKET` is set (production), so local schema diffs
 * miss it; the column is harmless where the plugin is off.
 */

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
alter table "public"."media" add column if not exists "_objectkey" character varying;
alter table "public"."stickers" add column if not exists "_objectkey" character varying;
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
alter table "public"."media" drop column if exists "_objectkey";
alter table "public"."stickers" drop column if exists "_objectkey";
`))
}
