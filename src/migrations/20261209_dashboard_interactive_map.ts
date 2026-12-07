import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Dashboard block: interactive (Leaflet) map — venue location, markers (parking, stops, …)
 * with transit lines and Jakdojade links. Adds `interactive` to the main media type.
 */

const KINDS = `'hotel', 'parking', 'bus', 'tram', 'train', 'metro', 'taxi', 'airport', 'food', 'shop', 'entrance', 'info', 'other'`
const LINE_TYPES = `'day', 'night', 'express', 'regional'`
const JAKDOJADE = `'none', 'toVenue', 'fromVenue'`

const createEnum = (name: string, values: string) => `
  DO $$ BEGIN
    CREATE TYPE "public"."${name}" AS ENUM(${values});
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;`

const addFk = (table: string, name: string, column: string, ref: string) => `
  DO $$ BEGIN
    ALTER TABLE "${table}" ADD CONSTRAINT "${name}" FOREIGN KEY ("${column}") REFERENCES "public"."${ref}"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;`

const forPrefix = (prefix: 'pages' | '_pages_v'): string => {
  const version = prefix === '_pages_v'
  const block = `${prefix}_blocks_dashboard`
  const places = `${block}_map_places`
  const lines = `${places}_lines`
  const id = version ? 'serial' : 'varchar'
  const parentId = version ? 'integer' : 'varchar'
  const uuid = version ? `,\n    "_uuid" varchar` : ''

  return `
  ${createEnum(`enum_${places}_kind`, KINDS)}
  ${createEnum(`enum_${places}_jakdojade`, JAKDOJADE)}
  ${createEnum(`enum_${lines}_type`, LINE_TYPES)}

  ALTER TABLE "${block}" ADD COLUMN IF NOT EXISTS "map_venue_name" varchar DEFAULT 'Hotel';
  ALTER TABLE "${block}" ADD COLUMN IF NOT EXISTS "map_venue_address" varchar;
  ALTER TABLE "${block}" ADD COLUMN IF NOT EXISTS "map_venue_location_lat" numeric;
  ALTER TABLE "${block}" ADD COLUMN IF NOT EXISTS "map_venue_location_lng" numeric;
  ALTER TABLE "${block}" ADD COLUMN IF NOT EXISTS "map_zoom" numeric DEFAULT 16;
  ALTER TABLE "${block}" ADD COLUMN IF NOT EXISTS "map_jakdojade_city" varchar;

  CREATE TABLE IF NOT EXISTS "${places}" (
    "_order" integer NOT NULL,
    "_parent_id" ${parentId} NOT NULL,
    "id" ${id} PRIMARY KEY NOT NULL,
    "kind" "enum_${places}_kind" DEFAULT 'bus',
    "name" varchar,
    "distance" varchar,
    "description" varchar,
    "location_lat" numeric,
    "location_lng" numeric,
    "jakdojade" "enum_${places}_jakdojade" DEFAULT 'none',
    "link" varchar,
    "link_label" varchar${uuid}
  );

  CREATE TABLE IF NOT EXISTS "${lines}" (
    "_order" integer NOT NULL,
    "_parent_id" ${parentId} NOT NULL,
    "id" ${id} PRIMARY KEY NOT NULL,
    "number" varchar,
    "type" "enum_${lines}_type" DEFAULT 'day',
    "direction" varchar${uuid}
  );

  ${addFk(places, `${places}_parent_id_fk`, '_parent_id', block)}
  ${addFk(lines, `${lines}_parent_id_fk`, '_parent_id', places)}

  CREATE INDEX IF NOT EXISTS "${places}_order_idx" ON "${places}" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "${places}_parent_id_idx" ON "${places}" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "${lines}_order_idx" ON "${lines}" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "${lines}_parent_id_idx" ON "${lines}" USING btree ("_parent_id");
`
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
  ALTER TYPE "public"."enum_pages_blocks_dashboard_main_media_type" ADD VALUE IF NOT EXISTS 'interactive' BEFORE 'map';
  ALTER TYPE "public"."enum__pages_v_blocks_dashboard_main_media_type" ADD VALUE IF NOT EXISTS 'interactive' BEFORE 'map';
  ${forPrefix('pages')}
  ${forPrefix('_pages_v')}
  `))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  const drop = (prefix: string) => {
    const block = `${prefix}_blocks_dashboard`
    const places = `${block}_map_places`
    const lines = `${places}_lines`
    return `
  DROP TABLE IF EXISTS "${lines}" CASCADE;
  DROP TABLE IF EXISTS "${places}" CASCADE;
  ALTER TABLE "${block}" DROP COLUMN IF EXISTS "map_venue_name";
  ALTER TABLE "${block}" DROP COLUMN IF EXISTS "map_venue_address";
  ALTER TABLE "${block}" DROP COLUMN IF EXISTS "map_venue_location_lat";
  ALTER TABLE "${block}" DROP COLUMN IF EXISTS "map_venue_location_lng";
  ALTER TABLE "${block}" DROP COLUMN IF EXISTS "map_zoom";
  ALTER TABLE "${block}" DROP COLUMN IF EXISTS "map_jakdojade_city";
  DROP TYPE IF EXISTS "public"."enum_${lines}_type";
  DROP TYPE IF EXISTS "public"."enum_${places}_jakdojade";
  DROP TYPE IF EXISTS "public"."enum_${places}_kind";
  UPDATE "${block}" SET "main_media_type" = 'map' WHERE "main_media_type" = 'interactive';`
  }
  // Postgres cannot drop a single enum value; 'interactive' stays in the type (unused).
  await db.execute(sql.raw(`${drop('pages')}\n${drop('_pages_v')}`))
}
