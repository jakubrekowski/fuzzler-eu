import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** The season's photo can come from the media library too, not only from an album. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "seasons_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "media_id" integer,
      "photos_id" integer,
      CONSTRAINT "seasons_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."seasons"("id") ON DELETE cascade,
      CONSTRAINT "seasons_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade,
      CONSTRAINT "seasons_rels_photos_fk" FOREIGN KEY ("photos_id") REFERENCES "public"."photos"("id") ON DELETE cascade
    );
    CREATE INDEX IF NOT EXISTS "seasons_rels_order_idx" ON "seasons_rels" USING btree ("order");
    CREATE INDEX IF NOT EXISTS "seasons_rels_parent_idx" ON "seasons_rels" USING btree ("parent_id");
    CREATE INDEX IF NOT EXISTS "seasons_rels_path_idx" ON "seasons_rels" USING btree ("path");
    CREATE INDEX IF NOT EXISTS "seasons_rels_media_id_idx" ON "seasons_rels" USING btree ("media_id");
    CREATE INDEX IF NOT EXISTS "seasons_rels_photos_id_idx" ON "seasons_rels" USING btree ("photos_id");

    INSERT INTO "seasons_rels" ("parent_id", "path", "photos_id")
      SELECT "id", 'cover', "cover_id" FROM "seasons" WHERE "cover_id" IS NOT NULL;
    ALTER TABLE "seasons" DROP COLUMN "cover_id";
  `)
}

/** A photo from the media library has no place in the old column and is dropped. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "seasons" ADD COLUMN "cover_id" integer;
    ALTER TABLE "seasons" ADD CONSTRAINT "seasons_cover_id_photos_id_fk"
      FOREIGN KEY ("cover_id") REFERENCES "public"."photos"("id") ON DELETE set null;
    CREATE INDEX "seasons_cover_idx" ON "seasons" USING btree ("cover_id");
    UPDATE "seasons" s SET "cover_id" = r."photos_id" FROM "seasons_rels" r
      WHERE r."parent_id" = s."id" AND r."path" = 'cover';
    DROP TABLE "seasons_rels";
  `)
}
