import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Telegram-style stickers: a `stickers` upload collection plus a `stickers` slot array on the
 * page hero and on every layout block. The slot tables are identical, so they are generated
 * from one template (mirrors what Payload's dev push creates).
 */

/** Table-name segment of every layout block (snake_case of the block slug). */
const BLOCKS = [
  'archive',
  'content',
  'countdown',
  'crew_list',
  'cta',
  'dashboard',
  'event_banner',
  'faq',
  'features',
  'form_block',
  'gallery',
  'marquee',
  'media_block',
  'posts_archive',
  'pricing',
  'recommendations',
  'schedule',
  'social',
]

type SlotTable = {
  table: string
  parent: string
  /** `_parent_id` type: block rows use varchar ids, the page/version rows use serial ids. */
  parentIdType: 'varchar' | 'integer'
  version: boolean
}

const slotTables: SlotTable[] = [
  { table: 'pages_hero_stickers', parent: 'pages', parentIdType: 'integer', version: false },
  { table: '_pages_v_version_hero_stickers', parent: '_pages_v', parentIdType: 'integer', version: true },
  ...BLOCKS.flatMap((block): SlotTable[] => [
    {
      table: `pages_blocks_${block}_stickers`,
      parent: `pages_blocks_${block}`,
      parentIdType: 'varchar',
      version: false,
    },
    {
      table: `_pages_v_blocks_${block}_stickers`,
      parent: `_pages_v_blocks_${block}`,
      parentIdType: 'integer',
      version: true,
    },
  ]),
]

const createSlotTable = ({ table, parent, parentIdType, version }: SlotTable): string => `
  DO $$ BEGIN
    CREATE TYPE "public"."enum_${table}_position" AS ENUM('top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN
    CREATE TYPE "public"."enum_${table}_size" AS ENUM('sm', 'md', 'lg');
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;

  CREATE TABLE IF NOT EXISTS "${table}" (
    "_order" integer NOT NULL,
    "_parent_id" ${parentIdType} NOT NULL,
    "id" ${version ? 'serial' : 'varchar'} PRIMARY KEY NOT NULL,
    "sticker_id" integer,
    "position" "enum_${table}_position" DEFAULT 'bottom-right',
    "size" "enum_${table}_size" DEFAULT 'md',
    "rotation" numeric DEFAULT -8${version ? ',\n    "_uuid" varchar' : ''}
  );

  DO $$ BEGIN
    ALTER TABLE "${table}" ADD CONSTRAINT "${table}_sticker_id_stickers_id_fk"
      FOREIGN KEY ("sticker_id") REFERENCES "public"."stickers"("id") ON DELETE set null ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN
    ALTER TABLE "${table}" ADD CONSTRAINT "${table}_parent_id_fk"
      FOREIGN KEY ("_parent_id") REFERENCES "public"."${parent}"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;

  CREATE INDEX IF NOT EXISTS "${table}_order_idx" ON "${table}" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "${table}_parent_id_idx" ON "${table}" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "${table}_sticker_idx" ON "${table}" USING btree ("sticker_id");
`

const dropSlotTable = ({ table }: SlotTable): string => `
  DROP TABLE IF EXISTS "${table}" CASCADE;
  DROP TYPE IF EXISTS "public"."enum_${table}_position";
  DROP TYPE IF EXISTS "public"."enum_${table}_size";
`

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "stickers" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" varchar NOT NULL,
      "outline" boolean DEFAULT true,
      "pack" varchar,
      "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
      "url" varchar,
      "thumbnail_u_r_l" varchar,
      "filename" varchar,
      "mime_type" varchar,
      "filesize" numeric,
      "width" numeric,
      "height" numeric,
      "focal_x" numeric,
      "focal_y" numeric
    );
    CREATE INDEX IF NOT EXISTS "stickers_updated_at_idx" ON "stickers" USING btree ("updated_at");
    CREATE INDEX IF NOT EXISTS "stickers_created_at_idx" ON "stickers" USING btree ("created_at");
    CREATE UNIQUE INDEX IF NOT EXISTS "stickers_filename_idx" ON "stickers" USING btree ("filename");

    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "stickers_id" integer;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_stickers_fk"
        FOREIGN KEY ("stickers_id") REFERENCES "public"."stickers"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_stickers_id_idx" ON "payload_locked_documents_rels" USING btree ("stickers_id");
  `)

  await db.execute(sql.raw(slotTables.map(createSlotTable).join('\n')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(slotTables.map(dropSlotTable).join('\n')))

  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_stickers_fk";
    DROP INDEX IF EXISTS "payload_locked_documents_rels_stickers_id_idx";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "stickers_id";
    DROP TABLE IF EXISTS "stickers" CASCADE;
  `)
}
