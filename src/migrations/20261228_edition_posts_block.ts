import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** „Wpisy edycji” block: posts of an edition as clippings, on pages and their versions. */

const targets = [
  { table: 'pages_blocks_edition_posts', parent: 'pages', version: false },
  { table: '_pages_v_blocks_edition_posts', parent: '_pages_v', version: true },
]

const upTarget = ({ table, parent, version }: (typeof targets)[number]) => {
  const stickers = `${table}_stickers`
  const id = version ? 'serial' : 'varchar'
  const uuid = version ? '"_uuid" varchar,' : ''
  return `
  CREATE TYPE "public"."enum_${stickers}_position" AS ENUM('top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right');
  CREATE TYPE "public"."enum_${stickers}_size" AS ENUM('sm', 'md', 'lg');
  CREATE TABLE "${table}" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL CONSTRAINT "${table}_parent_id_fk" REFERENCES "public"."${parent}"("id") ON DELETE cascade,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" ${id} PRIMARY KEY NOT NULL,
    "season_id" integer CONSTRAINT "${table}_season_id_seasons_id_fk" REFERENCES "public"."seasons"("id") ON DELETE set null,
    "heading" varchar,
    "limit" numeric DEFAULT 3,
    ${uuid}
    "block_name" varchar
  );
  CREATE TABLE "${stickers}" (
    "_order" integer NOT NULL,
    "_parent_id" ${version ? 'integer' : 'varchar'} NOT NULL CONSTRAINT "${stickers}_parent_id_fk" REFERENCES "public"."${table}"("id") ON DELETE cascade,
    "_locale" "_locales" NOT NULL,
    "id" ${id} PRIMARY KEY NOT NULL,
    "sticker_id" integer CONSTRAINT "${stickers}_sticker_id_fk" REFERENCES "public"."stickers"("id") ON DELETE set null,
    "position" "public"."enum_${stickers}_position" DEFAULT 'bottom-right',
    "size" "public"."enum_${stickers}_size" DEFAULT 'md',
    ${uuid}
    "rotation" numeric DEFAULT -8
  );
  CREATE INDEX "${table}_order_idx" ON "${table}" USING btree ("_order");
  CREATE INDEX "${table}_parent_id_idx" ON "${table}" USING btree ("_parent_id");
  CREATE INDEX "${table}_path_idx" ON "${table}" USING btree ("_path");
  CREATE INDEX "${table}_locale_idx" ON "${table}" USING btree ("_locale");
  CREATE INDEX "${table}_season_idx" ON "${table}" USING btree ("season_id");
  CREATE INDEX "${stickers}_order_idx" ON "${stickers}" USING btree ("_order");
  CREATE INDEX "${stickers}_parent_id_idx" ON "${stickers}" USING btree ("_parent_id");
  CREATE INDEX "${stickers}_locale_idx" ON "${stickers}" USING btree ("_locale");
  CREATE INDEX "${stickers}_sticker_idx" ON "${stickers}" USING btree ("sticker_id");
`
}

const downTarget = ({ table }: (typeof targets)[number]) => `
  DROP TABLE "${table}_stickers";
  DROP TABLE "${table}";
  DROP TYPE "public"."enum_${table}_stickers_position";
  DROP TYPE "public"."enum_${table}_stickers_size";
`

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(targets.map(upTarget).join('\n')))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(targets.map(downTarget).join('\n')))
}
