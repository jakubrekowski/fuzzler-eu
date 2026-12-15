import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * The archive header becomes a page hero (`hero.type = 'archive'`) instead of a layout block, the
 * edition outline loses its albums and videos, and photos take their licence from the album.
 * Headers and licences already in the database are carried over.
 */

type Target = {
  /** Page (or page version) rows per language. */
  locales: string
  /** Column prefix of the hero group. */
  hero: string
  heroEnum: string
  heroStickers: string
  header: string
  outline: string
  version: boolean
}

const targets: Target[] = [
  {
    locales: 'pages_locales',
    hero: 'hero',
    heroEnum: 'enum_pages_hero_type',
    heroStickers: 'pages_hero_stickers',
    header: 'pages_blocks_archive_header',
    outline: 'pages_blocks_edition_outline',
    version: false,
  },
  {
    locales: '_pages_v_locales',
    hero: 'version_hero',
    heroEnum: 'enum__pages_v_version_hero_type',
    heroStickers: '_pages_v_version_hero_stickers',
    header: '_pages_v_blocks_archive_header',
    outline: '_pages_v_blocks_edition_outline',
    version: true,
  },
]

const HERO_TYPES = ['none', 'highImpact', 'mediumImpact', 'lowImpact', 'subPage', 'home']

/** Swaps the enum instead of ADD VALUE: a value added in a transaction can't be used in it. */
const setHeroTypes = ({ locales, hero, heroEnum }: Target, values: string[]) => `
  ALTER TABLE "${locales}" ALTER COLUMN "${hero}_type" DROP DEFAULT;
  ALTER TYPE "public"."${heroEnum}" RENAME TO "${heroEnum}_old";
  CREATE TYPE "public"."${heroEnum}" AS ENUM(${values.map((v) => `'${v}'`).join(', ')});
  ALTER TABLE "${locales}" ALTER COLUMN "${hero}_type" TYPE "public"."${heroEnum}"
    USING "${hero}_type"::text::"public"."${heroEnum}";
  ALTER TABLE "${locales}" ALTER COLUMN "${hero}_type" SET DEFAULT 'lowImpact';
  DROP TYPE "public"."${heroEnum}_old";
`

const upTarget = (t: Target) => `
  ${setHeroTypes(t, [...HERO_TYPES, 'archive'])}
  ALTER TABLE "${t.locales}" ADD COLUMN IF NOT EXISTS "${t.hero}_archive_label" varchar;
  ALTER TABLE "${t.locales}" ADD COLUMN IF NOT EXISTS "${t.hero}_archive_title" varchar;
  ALTER TABLE "${t.locales}" ADD COLUMN IF NOT EXISTS "${t.hero}_archive_accent" varchar;
  ALTER TABLE "${t.locales}" ADD COLUMN IF NOT EXISTS "${t.hero}_archive_note" varchar;
  ALTER TABLE "${t.locales}" ADD COLUMN IF NOT EXISTS "${t.hero}_archive_show_editions" boolean DEFAULT true;

  CREATE TEMP TABLE "first_header" ON COMMIT DROP AS
    SELECT DISTINCT ON ("_parent_id", "_locale") *
    FROM "${t.header}" ORDER BY "_parent_id", "_locale", "_order";

  UPDATE "${t.locales}" l SET
    "${t.hero}_type" = 'archive',
    "${t.hero}_archive_label" = h."label",
    "${t.hero}_archive_title" = h."title",
    "${t.hero}_archive_accent" = h."accent",
    "${t.hero}_archive_note" = h."note",
    "${t.hero}_archive_show_editions" = h."show_editions"
  FROM "first_header" h
  WHERE h."_parent_id" = l."_parent_id" AND h."_locale" = l."_locale";

  INSERT INTO "${t.heroStickers}"
    ("_order", "_parent_id", "_locale", ${t.version ? '"_uuid"' : '"id"'}, "sticker_id", "position", "size", "rotation")
  SELECT
    s."_order" + (SELECT count(*) FROM "${t.heroStickers}" e
      WHERE e."_parent_id" = h."_parent_id" AND e."_locale" = h."_locale"),
    h."_parent_id", h."_locale", s.${t.version ? '"_uuid"' : '"id"'}, s."sticker_id",
    s."position"::text::"public"."enum_${t.heroStickers}_position",
    s."size"::text::"public"."enum_${t.heroStickers}_size",
    s."rotation"
  FROM "${t.header}_stickers" s JOIN "first_header" h ON h."id" = s."_parent_id";

  DROP TABLE "first_header";
  DROP TABLE "${t.header}_stickers";
  DROP TABLE "${t.header}";
  DROP TYPE "public"."enum_${t.header}_stickers_position";
  DROP TYPE "public"."enum_${t.header}_stickers_size";

  ALTER TABLE "${t.outline}" DROP COLUMN IF EXISTS "show_community";
  ALTER TABLE "${t.outline}" DROP COLUMN IF EXISTS "show_videos";
  ALTER TABLE "${t.outline}" DROP COLUMN IF EXISTS "pile_limit";
`

const downTarget = (t: Target) => {
  const id = t.version ? 'serial' : 'varchar'
  const uuid = t.version ? ', "_uuid" varchar' : ''
  const parent = t.version ? '_pages_v' : 'pages'
  const stickers = `${t.header}_stickers`
  return `
  CREATE TYPE "public"."enum_${stickers}_position" AS ENUM('top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right');
  CREATE TYPE "public"."enum_${stickers}_size" AS ENUM('sm', 'md', 'lg');
  CREATE TABLE "${t.header}" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL CONSTRAINT "${t.header}_parent_id_fk" REFERENCES "public"."${parent}"("id") ON DELETE cascade,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" ${id} PRIMARY KEY NOT NULL,
    "label" varchar,
    "title" varchar,
    "accent" varchar,
    "note" varchar,
    "show_editions" boolean DEFAULT true${uuid},
    "block_name" varchar
  );
  CREATE TABLE "${stickers}" (
    "_order" integer NOT NULL,
    "_parent_id" ${t.version ? 'integer' : 'varchar'} NOT NULL CONSTRAINT "${stickers}_parent_id_fk" REFERENCES "public"."${t.header}"("id") ON DELETE cascade,
    "_locale" "_locales" NOT NULL,
    "id" ${id} PRIMARY KEY NOT NULL,
    "sticker_id" integer REFERENCES "public"."stickers"("id") ON DELETE set null,
    "position" "public"."enum_${stickers}_position" DEFAULT 'bottom-right',
    "size" "public"."enum_${stickers}_size" DEFAULT 'md',
    "rotation" numeric DEFAULT -8${uuid}
  );
  CREATE INDEX "${t.header}_order_idx" ON "${t.header}" USING btree ("_order");
  CREATE INDEX "${t.header}_parent_id_idx" ON "${t.header}" USING btree ("_parent_id");
  CREATE INDEX "${t.header}_path_idx" ON "${t.header}" USING btree ("_path");
  CREATE INDEX "${t.header}_locale_idx" ON "${t.header}" USING btree ("_locale");
  CREATE INDEX "${stickers}_order_idx" ON "${stickers}" USING btree ("_order");
  CREATE INDEX "${stickers}_parent_id_idx" ON "${stickers}" USING btree ("_parent_id");
  CREATE INDEX "${stickers}_locale_idx" ON "${stickers}" USING btree ("_locale");
  CREATE INDEX "${stickers}_sticker_idx" ON "${stickers}" USING btree ("sticker_id");

  INSERT INTO "${t.header}"
    ("_order", "_parent_id", "_path", "_locale", ${t.version ? '"_uuid"' : '"id"'}, "label", "title", "accent", "note", "show_editions")
  SELECT 0, "_parent_id", '${t.version ? 'version.layout' : 'layout'}', "_locale", substr(md5(random()::text), 1, 24),
    "${t.hero}_archive_label", "${t.hero}_archive_title", "${t.hero}_archive_accent",
    "${t.hero}_archive_note", "${t.hero}_archive_show_editions"
  FROM "${t.locales}" WHERE "${t.hero}_type" = 'archive';

  UPDATE "${t.locales}" SET "${t.hero}_type" = 'none' WHERE "${t.hero}_type" = 'archive';
  ${setHeroTypes(t, HERO_TYPES)}
  ALTER TABLE "${t.locales}" DROP COLUMN "${t.hero}_archive_label";
  ALTER TABLE "${t.locales}" DROP COLUMN "${t.hero}_archive_title";
  ALTER TABLE "${t.locales}" DROP COLUMN "${t.hero}_archive_accent";
  ALTER TABLE "${t.locales}" DROP COLUMN "${t.hero}_archive_note";
  ALTER TABLE "${t.locales}" DROP COLUMN "${t.hero}_archive_show_editions";

  ALTER TABLE "${t.outline}" ADD COLUMN "show_community" boolean DEFAULT true;
  ALTER TABLE "${t.outline}" ADD COLUMN "show_videos" boolean DEFAULT true;
  ALTER TABLE "${t.outline}" ADD COLUMN "pile_limit" numeric DEFAULT 4;
`
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(targets.map(upTarget).join('\n')))

  // An album with no licence of its own gets the one all its photos share. When they differ, the
  // strictest applies: no photo may end up under a freer licence than its author gave.
  await db.execute(sql`
    UPDATE "albums" a SET "default_license" = (CASE
      WHEN p."different" = 1 THEN p."license" ELSE 'all-rights-reserved' END)::"public"."enum_albums_default_license"
    FROM (
      SELECT "album_id",
        count(DISTINCT coalesce("license"::text, 'all-rights-reserved')) AS "different",
        min(coalesce("license"::text, 'all-rights-reserved')) AS "license"
      FROM "photos" GROUP BY "album_id"
    ) p
    WHERE p."album_id" = a."id" AND a."default_license" IS NULL;

    ALTER TABLE "photos" DROP COLUMN IF EXISTS "license";
    DROP TYPE IF EXISTS "public"."enum_photos_license";
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(targets.map(downTarget).join('\n')))

  await db.execute(sql`
    CREATE TYPE "public"."enum_photos_license" AS ENUM('cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-nc-4.0', 'cc-by-nc-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'cc-by-2.0', 'cc-by-sa-2.0', 'cc0', 'public-domain', 'all-rights-reserved');
    ALTER TABLE "photos" ADD COLUMN "license" "public"."enum_photos_license";
    UPDATE "photos" p SET "license" = coalesce(a."default_license"::text, 'all-rights-reserved')::"public"."enum_photos_license"
      FROM "albums" a WHERE a."id" = p."album_id";
  `)
}
