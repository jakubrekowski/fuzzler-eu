import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Site theme select (Ustawienia witryny → Wygląd).
 * Adding a theme to src/themes/registry.ts later needs a migration with
 * `ALTER TYPE "public"."enum_site_settings_theme" ADD VALUE '<id>';`
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    DO $$ BEGIN
      CREATE TYPE "public"."enum_site_settings_theme" AS ENUM('fuzzler', 'water');
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END $$;

    ALTER TABLE "site_settings"
      ADD COLUMN IF NOT EXISTS "theme" "enum_site_settings_theme" DEFAULT 'fuzzler' NOT NULL;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "site_settings" DROP COLUMN IF EXISTS "theme";
    DROP TYPE IF EXISTS "public"."enum_site_settings_theme";
  `)
}
