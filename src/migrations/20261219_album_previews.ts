import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** Albums pick up to three photos for their pile (`previews`) instead of one `cover`. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "albums_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "photos_id" integer,
      CONSTRAINT "albums_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."albums"("id") ON DELETE cascade,
      CONSTRAINT "albums_rels_photos_fk" FOREIGN KEY ("photos_id") REFERENCES "public"."photos"("id") ON DELETE cascade
    );
    CREATE INDEX IF NOT EXISTS "albums_rels_order_idx" ON "albums_rels" USING btree ("order");
    CREATE INDEX IF NOT EXISTS "albums_rels_parent_idx" ON "albums_rels" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "albums_rels_path_idx" ON "albums_rels" USING btree ("path");
    CREATE INDEX IF NOT EXISTS "albums_rels_photos_id_idx" ON "albums_rels" USING btree ("photos_id");

    INSERT INTO "albums_rels" ("order", "parent_id", "path", "photos_id")
      SELECT 1, "id", 'previews', "cover_id" FROM "albums" WHERE "cover_id" IS NOT NULL;
    ALTER TABLE "albums" DROP COLUMN "cover_id";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "albums" ADD COLUMN "cover_id" integer;
    ALTER TABLE "albums" ADD CONSTRAINT "albums_cover_id_photos_id_fk"
      FOREIGN KEY ("cover_id") REFERENCES "public"."photos"("id") ON DELETE set null;
    CREATE INDEX "albums_cover_idx" ON "albums" USING btree ("cover_id");
    UPDATE "albums" a SET "cover_id" = (
      SELECT r."photos_id" FROM "albums_rels" r
      WHERE r."parent_id" = a."id" AND r."path" = 'previews' ORDER BY r."order" LIMIT 1
    );
    DROP TABLE "albums_rels";
  `)
}
