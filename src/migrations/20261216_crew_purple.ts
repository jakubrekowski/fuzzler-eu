import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_pages_blocks_crew_list_members_accent_color" ADD VALUE IF NOT EXISTS 'purple';
    ALTER TYPE "public"."enum__pages_v_blocks_crew_list_members_accent_color" ADD VALUE IF NOT EXISTS 'purple';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // PostgreSQL cannot drop individual enum values. Restore the default for older editors.
  await db.execute(sql`
    UPDATE "pages_blocks_crew_list_members" SET "accent_color" = 'orange' WHERE "accent_color" = 'purple';
    UPDATE "_pages_v_blocks_crew_list_members" SET "accent_color" = 'orange' WHERE "accent_color" = 'purple';
  `)
}
