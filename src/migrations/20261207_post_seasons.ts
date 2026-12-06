import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** Seasons (editions) collection + a season label on posts, used to archive past editions. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "seasons" (
      "id" serial PRIMARY KEY NOT NULL,
      "title" varchar NOT NULL,
      "start_date" timestamp(3) with time zone,
      "end_date" timestamp(3) with time zone,
      "archived" boolean DEFAULT false,
      "generate_slug" boolean DEFAULT true,
      "slug" varchar NOT NULL,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "seasons_slug_idx" ON "seasons" USING btree ("slug");
    CREATE INDEX IF NOT EXISTS "seasons_updated_at_idx" ON "seasons" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "seasons_created_at_idx" ON "seasons" USING btree ("created_at");

    ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "season_id" integer;
    ALTER TABLE "_posts_v" ADD COLUMN IF NOT EXISTS "version_season_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "seasons_id" integer;

    DO $$ BEGIN
      ALTER TABLE "posts" ADD CONSTRAINT "posts_season_id_seasons_id_fk"
        FOREIGN KEY ("season_id") REFERENCES "public"."seasons"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_season_id_seasons_id_fk"
        FOREIGN KEY ("version_season_id") REFERENCES "public"."seasons"("id") ON DELETE set null ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_seasons_fk"
        FOREIGN KEY ("seasons_id") REFERENCES "public"."seasons"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;

    CREATE INDEX IF NOT EXISTS "posts_season_idx" ON "posts" USING btree ("season_id");
    CREATE INDEX IF NOT EXISTS "_posts_v_version_version_season_idx" ON "_posts_v" USING btree ("version_season_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_seasons_id_idx" ON "payload_locked_documents_rels" USING btree ("seasons_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_seasons_fk";
    ALTER TABLE "_posts_v" DROP CONSTRAINT IF EXISTS "_posts_v_version_season_id_seasons_id_fk";
    ALTER TABLE "posts" DROP CONSTRAINT IF EXISTS "posts_season_id_seasons_id_fk";
    DROP INDEX IF EXISTS "payload_locked_documents_rels_seasons_id_idx";
    DROP INDEX IF EXISTS "_posts_v_version_version_season_idx";
    DROP INDEX IF EXISTS "posts_season_idx";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "seasons_id";
    ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_season_id";
    ALTER TABLE "posts" DROP COLUMN IF EXISTS "season_id";
    DROP TABLE IF EXISTS "seasons" CASCADE;
  `)
}
