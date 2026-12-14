import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Edition archive: contributors, albums, photos (upload), videos; seasons get archive fields;
 * pages get a parent page, a skin (appearance.skin) and an edition; four archive blocks.
 * Generated from a schema diff (drizzle push on a copy of the database), made idempotent.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql.raw(`
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_album_board_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_album_board_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_archive_header_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_archive_header_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_edition_outline_photo_side AS ENUM ( 'right', 'left' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_edition_outline_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_edition_outline_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_edition_teaser_mode AS ENUM ( 'latest', 'many' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_edition_teaser_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_blocks_edition_teaser_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum__pages_v_version_appearance_skin AS ENUM ( 'inherit', 'default', 'archive' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_albums_default_license AS ENUM ( 'cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-nc-4.0', 'cc-by-nc-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'cc-by-2.0', 'cc-by-sa-2.0', 'cc0', 'public-domain', 'all-rights-reserved' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_albums_kind AS ENUM ( 'official', 'community' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_albums_platform AS ENUM ( 'google-photos', 'flickr', 'icloud', 'google-drive', 'youtube', 'vimeo', 'instagram', 'telegram', 'other' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_albums_source AS ENUM ( 'upload', 'external' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_contributors_default_license AS ENUM ( 'cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-nc-4.0', 'cc-by-nc-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'cc-by-2.0', 'cc-by-sa-2.0', 'cc0', 'public-domain', 'all-rights-reserved' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_contributors_links_platform AS ENUM ( 'google-photos', 'flickr', 'icloud', 'google-drive', 'youtube', 'vimeo', 'instagram', 'telegram', 'other' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_appearance_skin AS ENUM ( 'inherit', 'default', 'archive' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_album_board_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_album_board_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_archive_header_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_archive_header_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_edition_outline_photo_side AS ENUM ( 'right', 'left' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_edition_outline_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_edition_outline_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_edition_teaser_mode AS ENUM ( 'latest', 'many' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_edition_teaser_stickers_position AS ENUM ( 'top-left', 'top-right', 'bottom-left', 'bottom-right', 'left', 'right' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_pages_blocks_edition_teaser_stickers_size AS ENUM ( 'sm', 'md', 'lg' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_photos_license AS ENUM ( 'cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-nc-4.0', 'cc-by-nc-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'cc-by-2.0', 'cc-by-sa-2.0', 'cc0', 'public-domain', 'all-rights-reserved' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_videos_license AS ENUM ( 'cc-by-4.0', 'cc-by-sa-4.0', 'cc-by-nc-4.0', 'cc-by-nc-sa-4.0', 'cc-by-3.0', 'cc-by-sa-3.0', 'cc-by-2.0', 'cc-by-sa-2.0', 'cc0', 'public-domain', 'all-rights-reserved' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN CREATE TYPE public.enum_videos_platform AS ENUM ( 'google-photos', 'flickr', 'icloud', 'google-drive', 'youtube', 'vimeo', 'instagram', 'telegram', 'other' ); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
ALTER TABLE public._pages_v ADD COLUMN IF NOT EXISTS version_parent_id integer;
ALTER TABLE public._pages_v ADD COLUMN IF NOT EXISTS version_appearance_skin public.enum__pages_v_version_appearance_skin DEFAULT 'inherit'::public.enum__pages_v_version_appearance_skin;
ALTER TABLE public._pages_v ADD COLUMN IF NOT EXISTS version_edition_id integer;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_album_board (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    season_id integer,
    heading character varying,
    show_filters boolean DEFAULT true,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_album_board_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_album_board_id_seq OWNED BY public._pages_v_blocks_album_board.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_album_board_stickers (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    sticker_id integer,
    "position" public.enum__pages_v_blocks_album_board_stickers_position DEFAULT 'bottom-right'::public.enum__pages_v_blocks_album_board_stickers_position,
    size public.enum__pages_v_blocks_album_board_stickers_size DEFAULT 'md'::public.enum__pages_v_blocks_album_board_stickers_size,
    rotation numeric DEFAULT '-8'::integer,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_album_board_stickers_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_album_board_stickers_id_seq OWNED BY public._pages_v_blocks_album_board_stickers.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_archive_header (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    label character varying,
    title character varying,
    accent character varying,
    note character varying,
    show_editions boolean DEFAULT true,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_archive_header_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_archive_header_id_seq OWNED BY public._pages_v_blocks_archive_header.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_archive_header_stickers (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    sticker_id integer,
    "position" public.enum__pages_v_blocks_archive_header_stickers_position DEFAULT 'bottom-right'::public.enum__pages_v_blocks_archive_header_stickers_position,
    size public.enum__pages_v_blocks_archive_header_stickers_size DEFAULT 'md'::public.enum__pages_v_blocks_archive_header_stickers_size,
    rotation numeric DEFAULT '-8'::integer,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_archive_header_stickers_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_archive_header_stickers_id_seq OWNED BY public._pages_v_blocks_archive_header_stickers.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_edition_outline (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    season_id integer,
    summary character varying,
    photo_side public.enum__pages_v_blocks_edition_outline_photo_side DEFAULT 'right'::public.enum__pages_v_blocks_edition_outline_photo_side,
    show_community boolean DEFAULT true,
    show_videos boolean DEFAULT true,
    pile_limit numeric DEFAULT 4,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_edition_outline_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_edition_outline_id_seq OWNED BY public._pages_v_blocks_edition_outline.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_edition_outline_stickers (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    sticker_id integer,
    "position" public.enum__pages_v_blocks_edition_outline_stickers_position DEFAULT 'bottom-right'::public.enum__pages_v_blocks_edition_outline_stickers_position,
    size public.enum__pages_v_blocks_edition_outline_stickers_size DEFAULT 'md'::public.enum__pages_v_blocks_edition_outline_stickers_size,
    rotation numeric DEFAULT '-8'::integer,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_edition_outline_stickers_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_edition_outline_stickers_id_seq OWNED BY public._pages_v_blocks_edition_outline_stickers.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_edition_teaser (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    mode public.enum__pages_v_blocks_edition_teaser_mode DEFAULT 'latest'::public.enum__pages_v_blocks_edition_teaser_mode,
    kicker character varying,
    heading character varying,
    lead character varying,
    note character varying,
    archive_page_id integer,
    _uuid character varying,
    block_name character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_edition_teaser_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_edition_teaser_id_seq OWNED BY public._pages_v_blocks_edition_teaser.id;
CREATE TABLE IF NOT EXISTS public._pages_v_blocks_edition_teaser_stickers (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _locale public._locales NOT NULL,
    id integer NOT NULL,
    sticker_id integer,
    "position" public.enum__pages_v_blocks_edition_teaser_stickers_position DEFAULT 'bottom-right'::public.enum__pages_v_blocks_edition_teaser_stickers_position,
    size public.enum__pages_v_blocks_edition_teaser_stickers_size DEFAULT 'md'::public.enum__pages_v_blocks_edition_teaser_stickers_size,
    rotation numeric DEFAULT '-8'::integer,
    _uuid character varying
);
CREATE SEQUENCE IF NOT EXISTS public._pages_v_blocks_edition_teaser_stickers_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public._pages_v_blocks_edition_teaser_stickers_id_seq OWNED BY public._pages_v_blocks_edition_teaser_stickers.id;
ALTER TABLE public._pages_v_rels ADD COLUMN IF NOT EXISTS seasons_id integer;
CREATE TABLE IF NOT EXISTS public.albums (
    id integer NOT NULL,
    season_id integer NOT NULL,
    kind public.enum_albums_kind DEFAULT 'community'::public.enum_albums_kind NOT NULL,
    source public.enum_albums_source DEFAULT 'upload'::public.enum_albums_source NOT NULL,
    url character varying,
    platform public.enum_albums_platform,
    item_count numeric,
    author_id integer,
    default_license public.enum_albums_default_license,
    cover_id integer,
    date timestamp(3) with time zone,
    sort_order numeric DEFAULT 0,
    hidden boolean DEFAULT false,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);
CREATE SEQUENCE IF NOT EXISTS public.albums_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.albums_id_seq OWNED BY public.albums.id;
CREATE TABLE IF NOT EXISTS public.albums_locales (
    title character varying NOT NULL,
    description character varying,
    id integer NOT NULL,
    _locale public._locales NOT NULL,
    _parent_id integer NOT NULL
);
CREATE SEQUENCE IF NOT EXISTS public.albums_locales_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.albums_locales_id_seq OWNED BY public.albums_locales.id;
CREATE TABLE IF NOT EXISTS public.contributors (
    id integer NOT NULL,
    name character varying NOT NULL,
    default_license public.enum_contributors_default_license,
    note character varying,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);
CREATE SEQUENCE IF NOT EXISTS public.contributors_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.contributors_id_seq OWNED BY public.contributors.id;
CREATE TABLE IF NOT EXISTS public.contributors_links (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    platform public.enum_contributors_links_platform,
    url character varying NOT NULL
);
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS parent_id integer;
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS appearance_skin public.enum_pages_appearance_skin DEFAULT 'inherit'::public.enum_pages_appearance_skin;
ALTER TABLE public.pages ADD COLUMN IF NOT EXISTS edition_id integer;
CREATE TABLE IF NOT EXISTS public.pages_blocks_album_board (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    season_id integer,
    heading character varying,
    show_filters boolean DEFAULT true,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_album_board_stickers (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    sticker_id integer,
    "position" public.enum_pages_blocks_album_board_stickers_position DEFAULT 'bottom-right'::public.enum_pages_blocks_album_board_stickers_position,
    size public.enum_pages_blocks_album_board_stickers_size DEFAULT 'md'::public.enum_pages_blocks_album_board_stickers_size,
    rotation numeric DEFAULT '-8'::integer
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_archive_header (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    label character varying,
    title character varying,
    accent character varying,
    note character varying,
    show_editions boolean DEFAULT true,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_archive_header_stickers (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    sticker_id integer,
    "position" public.enum_pages_blocks_archive_header_stickers_position DEFAULT 'bottom-right'::public.enum_pages_blocks_archive_header_stickers_position,
    size public.enum_pages_blocks_archive_header_stickers_size DEFAULT 'md'::public.enum_pages_blocks_archive_header_stickers_size,
    rotation numeric DEFAULT '-8'::integer
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_edition_outline (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    season_id integer,
    summary character varying,
    photo_side public.enum_pages_blocks_edition_outline_photo_side DEFAULT 'right'::public.enum_pages_blocks_edition_outline_photo_side,
    show_community boolean DEFAULT true,
    show_videos boolean DEFAULT true,
    pile_limit numeric DEFAULT 4,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_edition_outline_stickers (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    sticker_id integer,
    "position" public.enum_pages_blocks_edition_outline_stickers_position DEFAULT 'bottom-right'::public.enum_pages_blocks_edition_outline_stickers_position,
    size public.enum_pages_blocks_edition_outline_stickers_size DEFAULT 'md'::public.enum_pages_blocks_edition_outline_stickers_size,
    rotation numeric DEFAULT '-8'::integer
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_edition_teaser (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    _path text NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    mode public.enum_pages_blocks_edition_teaser_mode DEFAULT 'latest'::public.enum_pages_blocks_edition_teaser_mode,
    kicker character varying,
    heading character varying,
    lead character varying,
    note character varying,
    archive_page_id integer,
    block_name character varying
);
CREATE TABLE IF NOT EXISTS public.pages_blocks_edition_teaser_stickers (
    _order integer NOT NULL,
    _parent_id character varying NOT NULL,
    _locale public._locales NOT NULL,
    id character varying NOT NULL,
    sticker_id integer,
    "position" public.enum_pages_blocks_edition_teaser_stickers_position DEFAULT 'bottom-right'::public.enum_pages_blocks_edition_teaser_stickers_position,
    size public.enum_pages_blocks_edition_teaser_stickers_size DEFAULT 'md'::public.enum_pages_blocks_edition_teaser_stickers_size,
    rotation numeric DEFAULT '-8'::integer
);
ALTER TABLE public.pages_rels ADD COLUMN IF NOT EXISTS seasons_id integer;
ALTER TABLE public.payload_locked_documents_rels ADD COLUMN IF NOT EXISTS albums_id integer;
ALTER TABLE public.payload_locked_documents_rels ADD COLUMN IF NOT EXISTS photos_id integer;
ALTER TABLE public.payload_locked_documents_rels ADD COLUMN IF NOT EXISTS videos_id integer;
ALTER TABLE public.payload_locked_documents_rels ADD COLUMN IF NOT EXISTS contributors_id integer;
CREATE TABLE IF NOT EXISTS public.photos (
    id integer NOT NULL,
    album_id integer NOT NULL,
    author_id integer,
    license public.enum_photos_license,
    taken_at timestamp(3) with time zone,
    sort_order numeric DEFAULT 0,
    featured boolean DEFAULT false,
    hidden boolean DEFAULT false,
    lqip character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    url character varying,
    thumbnail_u_r_l character varying,
    filename character varying,
    mime_type character varying,
    filesize numeric,
    width numeric,
    height numeric,
    focal_x numeric,
    focal_y numeric,
    sizes_instax_sm_url character varying,
    sizes_instax_sm_width numeric,
    sizes_instax_sm_height numeric,
    sizes_instax_sm_mime_type character varying,
    sizes_instax_sm_filesize numeric,
    sizes_instax_sm_filename character varying,
    sizes_instax_url character varying,
    sizes_instax_width numeric,
    sizes_instax_height numeric,
    sizes_instax_mime_type character varying,
    sizes_instax_filesize numeric,
    sizes_instax_filename character varying,
    sizes_thumb_url character varying,
    sizes_thumb_width numeric,
    sizes_thumb_height numeric,
    sizes_thumb_mime_type character varying,
    sizes_thumb_filesize numeric,
    sizes_thumb_filename character varying,
    sizes_medium_url character varying,
    sizes_medium_width numeric,
    sizes_medium_height numeric,
    sizes_medium_mime_type character varying,
    sizes_medium_filesize numeric,
    sizes_medium_filename character varying,
    sizes_large_url character varying,
    sizes_large_width numeric,
    sizes_large_height numeric,
    sizes_large_mime_type character varying,
    sizes_large_filesize numeric,
    sizes_large_filename character varying
);
CREATE SEQUENCE IF NOT EXISTS public.photos_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.photos_id_seq OWNED BY public.photos.id;
CREATE TABLE IF NOT EXISTS public.photos_locales (
    alt character varying,
    id integer NOT NULL,
    _locale public._locales NOT NULL,
    _parent_id integer NOT NULL
);
CREATE SEQUENCE IF NOT EXISTS public.photos_locales_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.photos_locales_id_seq OWNED BY public.photos_locales.id;
ALTER TABLE public.seasons ADD COLUMN IF NOT EXISTS number numeric;
ALTER TABLE public.seasons ADD COLUMN IF NOT EXISTS location character varying;
ALTER TABLE public.seasons ADD COLUMN IF NOT EXISTS attendees numeric;
ALTER TABLE public.seasons ADD COLUMN IF NOT EXISTS cover_id integer;
ALTER TABLE public.seasons_locales ADD COLUMN IF NOT EXISTS tagline character varying;
ALTER TABLE public.seasons_locales ADD COLUMN IF NOT EXISTS summary character varying;
CREATE TABLE IF NOT EXISTS public.videos (
    id integer NOT NULL,
    url character varying NOT NULL,
    platform public.enum_videos_platform,
    season_id integer NOT NULL,
    album_id integer,
    author_id integer,
    license public.enum_videos_license,
    poster_id integer,
    duration character varying,
    published_at timestamp(3) with time zone,
    sort_order numeric DEFAULT 0,
    hidden boolean DEFAULT false,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);
CREATE SEQUENCE IF NOT EXISTS public.videos_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.videos_id_seq OWNED BY public.videos.id;
CREATE TABLE IF NOT EXISTS public.videos_locales (
    title character varying NOT NULL,
    id integer NOT NULL,
    _locale public._locales NOT NULL,
    _parent_id integer NOT NULL
);
CREATE SEQUENCE IF NOT EXISTS public.videos_locales_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.videos_locales_id_seq OWNED BY public.videos_locales.id;
ALTER TABLE ONLY public._pages_v_blocks_album_board ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_album_board_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_album_board_stickers ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_album_board_stickers_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_archive_header ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_archive_header_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_archive_header_stickers ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_archive_header_stickers_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_edition_outline ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_edition_outline_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_edition_outline_stickers ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_edition_outline_stickers_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_edition_teaser ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_edition_teaser_id_seq'::regclass);
ALTER TABLE ONLY public._pages_v_blocks_edition_teaser_stickers ALTER COLUMN id SET DEFAULT nextval('public._pages_v_blocks_edition_teaser_stickers_id_seq'::regclass);
ALTER TABLE ONLY public.albums ALTER COLUMN id SET DEFAULT nextval('public.albums_id_seq'::regclass);
ALTER TABLE ONLY public.albums_locales ALTER COLUMN id SET DEFAULT nextval('public.albums_locales_id_seq'::regclass);
ALTER TABLE ONLY public.contributors ALTER COLUMN id SET DEFAULT nextval('public.contributors_id_seq'::regclass);
ALTER TABLE ONLY public.photos ALTER COLUMN id SET DEFAULT nextval('public.photos_id_seq'::regclass);
ALTER TABLE ONLY public.photos_locales ALTER COLUMN id SET DEFAULT nextval('public.photos_locales_id_seq'::regclass);
ALTER TABLE ONLY public.videos ALTER COLUMN id SET DEFAULT nextval('public.videos_id_seq'::regclass);
ALTER TABLE ONLY public.videos_locales ALTER COLUMN id SET DEFAULT nextval('public.videos_locales_id_seq'::regclass);
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_album_board ADD CONSTRAINT _pages_v_blocks_album_board_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_album_board_stickers ADD CONSTRAINT _pages_v_blocks_album_board_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_archive_header ADD CONSTRAINT _pages_v_blocks_archive_header_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_archive_header_stickers ADD CONSTRAINT _pages_v_blocks_archive_header_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_outline ADD CONSTRAINT _pages_v_blocks_edition_outline_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_outline_stickers ADD CONSTRAINT _pages_v_blocks_edition_outline_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_teaser ADD CONSTRAINT _pages_v_blocks_edition_teaser_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_teaser_stickers ADD CONSTRAINT _pages_v_blocks_edition_teaser_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.albums_locales ADD CONSTRAINT albums_locales_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.albums ADD CONSTRAINT albums_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.contributors_links ADD CONSTRAINT contributors_links_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.contributors ADD CONSTRAINT contributors_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_album_board ADD CONSTRAINT pages_blocks_album_board_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_album_board_stickers ADD CONSTRAINT pages_blocks_album_board_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_archive_header ADD CONSTRAINT pages_blocks_archive_header_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_archive_header_stickers ADD CONSTRAINT pages_blocks_archive_header_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_outline ADD CONSTRAINT pages_blocks_edition_outline_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_outline_stickers ADD CONSTRAINT pages_blocks_edition_outline_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_teaser ADD CONSTRAINT pages_blocks_edition_teaser_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_teaser_stickers ADD CONSTRAINT pages_blocks_edition_teaser_stickers_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.photos_locales ADD CONSTRAINT photos_locales_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.photos ADD CONSTRAINT photos_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.videos_locales ADD CONSTRAINT videos_locales_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.videos ADD CONSTRAINT videos_pkey PRIMARY KEY (id); EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_locale_idx ON public._pages_v_blocks_album_board USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_order_idx ON public._pages_v_blocks_album_board USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_parent_id_idx ON public._pages_v_blocks_album_board USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_path_idx ON public._pages_v_blocks_album_board USING btree (_path);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_season_idx ON public._pages_v_blocks_album_board USING btree (season_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_stickers_locale_idx ON public._pages_v_blocks_album_board_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_stickers_order_idx ON public._pages_v_blocks_album_board_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_stickers_parent_id_idx ON public._pages_v_blocks_album_board_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_album_board_stickers_sticker_idx ON public._pages_v_blocks_album_board_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_locale_idx ON public._pages_v_blocks_archive_header USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_order_idx ON public._pages_v_blocks_archive_header USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_parent_id_idx ON public._pages_v_blocks_archive_header USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_path_idx ON public._pages_v_blocks_archive_header USING btree (_path);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_stickers_locale_idx ON public._pages_v_blocks_archive_header_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_stickers_order_idx ON public._pages_v_blocks_archive_header_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_stickers_parent_id_idx ON public._pages_v_blocks_archive_header_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_archive_header_stickers_sticker_idx ON public._pages_v_blocks_archive_header_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_locale_idx ON public._pages_v_blocks_edition_outline USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_order_idx ON public._pages_v_blocks_edition_outline USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_parent_id_idx ON public._pages_v_blocks_edition_outline USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_path_idx ON public._pages_v_blocks_edition_outline USING btree (_path);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_season_idx ON public._pages_v_blocks_edition_outline USING btree (season_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_stickers_locale_idx ON public._pages_v_blocks_edition_outline_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_stickers_order_idx ON public._pages_v_blocks_edition_outline_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_stickers_parent_id_idx ON public._pages_v_blocks_edition_outline_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_outline_stickers_sticker_idx ON public._pages_v_blocks_edition_outline_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_archive_page_idx ON public._pages_v_blocks_edition_teaser USING btree (archive_page_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_locale_idx ON public._pages_v_blocks_edition_teaser USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_order_idx ON public._pages_v_blocks_edition_teaser USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_parent_id_idx ON public._pages_v_blocks_edition_teaser USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_path_idx ON public._pages_v_blocks_edition_teaser USING btree (_path);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_stickers_locale_idx ON public._pages_v_blocks_edition_teaser_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_stickers_order_idx ON public._pages_v_blocks_edition_teaser_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_stickers_parent_id_idx ON public._pages_v_blocks_edition_teaser_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS _pages_v_blocks_edition_teaser_stickers_sticker_idx ON public._pages_v_blocks_edition_teaser_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS _pages_v_rels_seasons_id_idx ON public._pages_v_rels USING btree (seasons_id, locale);
CREATE INDEX IF NOT EXISTS _pages_v_version_version_edition_idx ON public._pages_v USING btree (version_edition_id);
CREATE INDEX IF NOT EXISTS _pages_v_version_version_parent_idx ON public._pages_v USING btree (version_parent_id);
CREATE INDEX IF NOT EXISTS albums_author_idx ON public.albums USING btree (author_id);
CREATE INDEX IF NOT EXISTS albums_cover_idx ON public.albums USING btree (cover_id);
CREATE INDEX IF NOT EXISTS albums_created_at_idx ON public.albums USING btree (created_at);
CREATE UNIQUE INDEX IF NOT EXISTS albums_locales_locale_parent_id_unique ON public.albums_locales USING btree (_locale, _parent_id);
CREATE INDEX IF NOT EXISTS albums_locales_parent_id_idx ON public.albums_locales USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS albums_season_idx ON public.albums USING btree (season_id);
CREATE UNIQUE INDEX IF NOT EXISTS albums_slug_idx ON public.albums USING btree (slug);
CREATE INDEX IF NOT EXISTS albums_updated_at_idx ON public.albums USING btree (updated_at);
CREATE INDEX IF NOT EXISTS contributors_created_at_idx ON public.contributors USING btree (created_at);
CREATE INDEX IF NOT EXISTS contributors_links_order_idx ON public.contributors_links USING btree (_order);
CREATE INDEX IF NOT EXISTS contributors_links_parent_id_idx ON public.contributors_links USING btree (_parent_id);
CREATE UNIQUE INDEX IF NOT EXISTS contributors_slug_idx ON public.contributors USING btree (slug);
CREATE INDEX IF NOT EXISTS contributors_updated_at_idx ON public.contributors USING btree (updated_at);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_locale_idx ON public.pages_blocks_album_board USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_order_idx ON public.pages_blocks_album_board USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_parent_id_idx ON public.pages_blocks_album_board USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_path_idx ON public.pages_blocks_album_board USING btree (_path);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_season_idx ON public.pages_blocks_album_board USING btree (season_id);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_stickers_locale_idx ON public.pages_blocks_album_board_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_stickers_order_idx ON public.pages_blocks_album_board_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_stickers_parent_id_idx ON public.pages_blocks_album_board_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_album_board_stickers_sticker_idx ON public.pages_blocks_album_board_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_locale_idx ON public.pages_blocks_archive_header USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_order_idx ON public.pages_blocks_archive_header USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_parent_id_idx ON public.pages_blocks_archive_header USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_path_idx ON public.pages_blocks_archive_header USING btree (_path);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_stickers_locale_idx ON public.pages_blocks_archive_header_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_stickers_order_idx ON public.pages_blocks_archive_header_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_stickers_parent_id_idx ON public.pages_blocks_archive_header_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_archive_header_stickers_sticker_idx ON public.pages_blocks_archive_header_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_locale_idx ON public.pages_blocks_edition_outline USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_order_idx ON public.pages_blocks_edition_outline USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_parent_id_idx ON public.pages_blocks_edition_outline USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_path_idx ON public.pages_blocks_edition_outline USING btree (_path);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_season_idx ON public.pages_blocks_edition_outline USING btree (season_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_stickers_locale_idx ON public.pages_blocks_edition_outline_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_stickers_order_idx ON public.pages_blocks_edition_outline_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_stickers_parent_id_idx ON public.pages_blocks_edition_outline_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_outline_stickers_sticker_idx ON public.pages_blocks_edition_outline_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_archive_page_idx ON public.pages_blocks_edition_teaser USING btree (archive_page_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_locale_idx ON public.pages_blocks_edition_teaser USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_order_idx ON public.pages_blocks_edition_teaser USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_parent_id_idx ON public.pages_blocks_edition_teaser USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_path_idx ON public.pages_blocks_edition_teaser USING btree (_path);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_stickers_locale_idx ON public.pages_blocks_edition_teaser_stickers USING btree (_locale);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_stickers_order_idx ON public.pages_blocks_edition_teaser_stickers USING btree (_order);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_stickers_parent_id_idx ON public.pages_blocks_edition_teaser_stickers USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS pages_blocks_edition_teaser_stickers_sticker_idx ON public.pages_blocks_edition_teaser_stickers USING btree (sticker_id);
CREATE INDEX IF NOT EXISTS pages_edition_idx ON public.pages USING btree (edition_id);
CREATE INDEX IF NOT EXISTS pages_parent_idx ON public.pages USING btree (parent_id);
CREATE INDEX IF NOT EXISTS pages_rels_seasons_id_idx ON public.pages_rels USING btree (seasons_id, locale);
CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_albums_id_idx ON public.payload_locked_documents_rels USING btree (albums_id);
CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_contributors_id_idx ON public.payload_locked_documents_rels USING btree (contributors_id);
CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_photos_id_idx ON public.payload_locked_documents_rels USING btree (photos_id);
CREATE INDEX IF NOT EXISTS payload_locked_documents_rels_videos_id_idx ON public.payload_locked_documents_rels USING btree (videos_id);
CREATE INDEX IF NOT EXISTS photos_album_idx ON public.photos USING btree (album_id);
CREATE INDEX IF NOT EXISTS photos_author_idx ON public.photos USING btree (author_id);
CREATE INDEX IF NOT EXISTS photos_created_at_idx ON public.photos USING btree (created_at);
CREATE UNIQUE INDEX IF NOT EXISTS photos_filename_idx ON public.photos USING btree (filename);
CREATE INDEX IF NOT EXISTS photos_hidden_idx ON public.photos USING btree (hidden);
CREATE UNIQUE INDEX IF NOT EXISTS photos_locales_locale_parent_id_unique ON public.photos_locales USING btree (_locale, _parent_id);
CREATE INDEX IF NOT EXISTS photos_locales_parent_id_idx ON public.photos_locales USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS photos_sizes_instax_sizes_instax_filename_idx ON public.photos USING btree (sizes_instax_filename);
CREATE INDEX IF NOT EXISTS photos_sizes_instax_sm_sizes_instax_sm_filename_idx ON public.photos USING btree (sizes_instax_sm_filename);
CREATE INDEX IF NOT EXISTS photos_sizes_large_sizes_large_filename_idx ON public.photos USING btree (sizes_large_filename);
CREATE INDEX IF NOT EXISTS photos_sizes_medium_sizes_medium_filename_idx ON public.photos USING btree (sizes_medium_filename);
CREATE INDEX IF NOT EXISTS photos_sizes_thumb_sizes_thumb_filename_idx ON public.photos USING btree (sizes_thumb_filename);
CREATE INDEX IF NOT EXISTS photos_sort_order_idx ON public.photos USING btree (sort_order);
CREATE INDEX IF NOT EXISTS photos_updated_at_idx ON public.photos USING btree (updated_at);
CREATE INDEX IF NOT EXISTS seasons_cover_idx ON public.seasons USING btree (cover_id);
CREATE INDEX IF NOT EXISTS videos_album_idx ON public.videos USING btree (album_id);
CREATE INDEX IF NOT EXISTS videos_author_idx ON public.videos USING btree (author_id);
CREATE INDEX IF NOT EXISTS videos_created_at_idx ON public.videos USING btree (created_at);
CREATE UNIQUE INDEX IF NOT EXISTS videos_locales_locale_parent_id_unique ON public.videos_locales USING btree (_locale, _parent_id);
CREATE INDEX IF NOT EXISTS videos_locales_parent_id_idx ON public.videos_locales USING btree (_parent_id);
CREATE INDEX IF NOT EXISTS videos_poster_idx ON public.videos USING btree (poster_id);
CREATE INDEX IF NOT EXISTS videos_season_idx ON public.videos USING btree (season_id);
CREATE INDEX IF NOT EXISTS videos_updated_at_idx ON public.videos USING btree (updated_at);
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_album_board ADD CONSTRAINT _pages_v_blocks_album_board_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_album_board ADD CONSTRAINT _pages_v_blocks_album_board_season_id_seasons_id_fk FOREIGN KEY (season_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_album_board_stickers ADD CONSTRAINT _pages_v_blocks_album_board_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v_blocks_album_board(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_album_board_stickers ADD CONSTRAINT _pages_v_blocks_album_board_stickers_sticker_id_stickers_id_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_archive_header ADD CONSTRAINT _pages_v_blocks_archive_header_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_archive_header_stickers ADD CONSTRAINT _pages_v_blocks_archive_header_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v_blocks_archive_header(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_archive_header_stickers ADD CONSTRAINT _pages_v_blocks_archive_header_stickers_sticker_id__f42bb1d1_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_outline ADD CONSTRAINT _pages_v_blocks_edition_outline_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_outline ADD CONSTRAINT _pages_v_blocks_edition_outline_season_id_seasons_id_fk FOREIGN KEY (season_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_outline_stickers ADD CONSTRAINT _pages_v_blocks_edition_outline_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v_blocks_edition_outline(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_outline_stickers ADD CONSTRAINT _pages_v_blocks_edition_outline_stickers_sticker_id_b1cc78ec_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_teaser ADD CONSTRAINT _pages_v_blocks_edition_teaser_archive_page_id_pages_id_fk FOREIGN KEY (archive_page_id) REFERENCES public.pages(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_teaser ADD CONSTRAINT _pages_v_blocks_edition_teaser_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_teaser_stickers ADD CONSTRAINT _pages_v_blocks_edition_teaser_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._pages_v_blocks_edition_teaser(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_blocks_edition_teaser_stickers ADD CONSTRAINT _pages_v_blocks_edition_teaser_stickers_sticker_id__2de26f8e_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v_rels ADD CONSTRAINT _pages_v_rels_seasons_fk FOREIGN KEY (seasons_id) REFERENCES public.seasons(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v ADD CONSTRAINT _pages_v_version_edition_id_seasons_id_fk FOREIGN KEY (version_edition_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public._pages_v ADD CONSTRAINT _pages_v_version_parent_id_pages_id_fk FOREIGN KEY (version_parent_id) REFERENCES public.pages(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.albums ADD CONSTRAINT albums_author_id_contributors_id_fk FOREIGN KEY (author_id) REFERENCES public.contributors(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.albums ADD CONSTRAINT albums_cover_id_photos_id_fk FOREIGN KEY (cover_id) REFERENCES public.photos(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.albums_locales ADD CONSTRAINT albums_locales_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.albums(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.albums ADD CONSTRAINT albums_season_id_seasons_id_fk FOREIGN KEY (season_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.contributors_links ADD CONSTRAINT contributors_links_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.contributors(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_album_board ADD CONSTRAINT pages_blocks_album_board_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_album_board ADD CONSTRAINT pages_blocks_album_board_season_id_seasons_id_fk FOREIGN KEY (season_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_album_board_stickers ADD CONSTRAINT pages_blocks_album_board_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages_blocks_album_board(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_album_board_stickers ADD CONSTRAINT pages_blocks_album_board_stickers_sticker_id_stickers_id_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_archive_header ADD CONSTRAINT pages_blocks_archive_header_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_archive_header_stickers ADD CONSTRAINT pages_blocks_archive_header_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages_blocks_archive_header(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_archive_header_stickers ADD CONSTRAINT pages_blocks_archive_header_stickers_sticker_id_stickers_id_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_outline ADD CONSTRAINT pages_blocks_edition_outline_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_outline ADD CONSTRAINT pages_blocks_edition_outline_season_id_seasons_id_fk FOREIGN KEY (season_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_outline_stickers ADD CONSTRAINT pages_blocks_edition_outline_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages_blocks_edition_outline(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_outline_stickers ADD CONSTRAINT pages_blocks_edition_outline_stickers_sticker_id_stickers_id_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_teaser ADD CONSTRAINT pages_blocks_edition_teaser_archive_page_id_pages_id_fk FOREIGN KEY (archive_page_id) REFERENCES public.pages(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_teaser ADD CONSTRAINT pages_blocks_edition_teaser_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_teaser_stickers ADD CONSTRAINT pages_blocks_edition_teaser_stickers_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.pages_blocks_edition_teaser(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_blocks_edition_teaser_stickers ADD CONSTRAINT pages_blocks_edition_teaser_stickers_sticker_id_stickers_id_fk FOREIGN KEY (sticker_id) REFERENCES public.stickers(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages ADD CONSTRAINT pages_edition_id_seasons_id_fk FOREIGN KEY (edition_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages ADD CONSTRAINT pages_parent_id_pages_id_fk FOREIGN KEY (parent_id) REFERENCES public.pages(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.pages_rels ADD CONSTRAINT pages_rels_seasons_fk FOREIGN KEY (seasons_id) REFERENCES public.seasons(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.payload_locked_documents_rels ADD CONSTRAINT payload_locked_documents_rels_albums_fk FOREIGN KEY (albums_id) REFERENCES public.albums(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.payload_locked_documents_rels ADD CONSTRAINT payload_locked_documents_rels_contributors_fk FOREIGN KEY (contributors_id) REFERENCES public.contributors(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.payload_locked_documents_rels ADD CONSTRAINT payload_locked_documents_rels_photos_fk FOREIGN KEY (photos_id) REFERENCES public.photos(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.payload_locked_documents_rels ADD CONSTRAINT payload_locked_documents_rels_videos_fk FOREIGN KEY (videos_id) REFERENCES public.videos(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.photos ADD CONSTRAINT photos_album_id_albums_id_fk FOREIGN KEY (album_id) REFERENCES public.albums(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.photos ADD CONSTRAINT photos_author_id_contributors_id_fk FOREIGN KEY (author_id) REFERENCES public.contributors(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.photos_locales ADD CONSTRAINT photos_locales_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.photos(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.seasons ADD CONSTRAINT seasons_cover_id_photos_id_fk FOREIGN KEY (cover_id) REFERENCES public.photos(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.videos ADD CONSTRAINT videos_album_id_albums_id_fk FOREIGN KEY (album_id) REFERENCES public.albums(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.videos ADD CONSTRAINT videos_author_id_contributors_id_fk FOREIGN KEY (author_id) REFERENCES public.contributors(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.videos_locales ADD CONSTRAINT videos_locales_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.videos(id) ON DELETE CASCADE; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.videos ADD CONSTRAINT videos_poster_id_media_id_fk FOREIGN KEY (poster_id) REFERENCES public.media(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
DO $$ BEGIN ALTER TABLE ONLY public.videos ADD CONSTRAINT videos_season_id_seasons_id_fk FOREIGN KEY (season_id) REFERENCES public.seasons(id) ON DELETE SET NULL; EXCEPTION WHEN duplicate_object OR invalid_table_definition THEN NULL; END $$;
`))
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql.raw(`
ALTER TABLE public._pages_v DROP COLUMN IF EXISTS version_parent_id;
ALTER TABLE public._pages_v DROP COLUMN IF EXISTS version_appearance_skin;
ALTER TABLE public._pages_v DROP COLUMN IF EXISTS version_edition_id;
ALTER TABLE public._pages_v_rels DROP COLUMN IF EXISTS seasons_id;
ALTER TABLE public.pages DROP COLUMN IF EXISTS parent_id;
ALTER TABLE public.pages DROP COLUMN IF EXISTS appearance_skin;
ALTER TABLE public.pages DROP COLUMN IF EXISTS edition_id;
ALTER TABLE public.pages_rels DROP COLUMN IF EXISTS seasons_id;
ALTER TABLE public.payload_locked_documents_rels DROP COLUMN IF EXISTS albums_id;
ALTER TABLE public.payload_locked_documents_rels DROP COLUMN IF EXISTS photos_id;
ALTER TABLE public.payload_locked_documents_rels DROP COLUMN IF EXISTS videos_id;
ALTER TABLE public.payload_locked_documents_rels DROP COLUMN IF EXISTS contributors_id;
ALTER TABLE public.seasons DROP COLUMN IF EXISTS number;
ALTER TABLE public.seasons DROP COLUMN IF EXISTS location;
ALTER TABLE public.seasons DROP COLUMN IF EXISTS attendees;
ALTER TABLE public.seasons DROP COLUMN IF EXISTS cover_id;
ALTER TABLE public.seasons_locales DROP COLUMN IF EXISTS tagline;
ALTER TABLE public.seasons_locales DROP COLUMN IF EXISTS summary;
DROP TABLE IF EXISTS public.videos_locales CASCADE;
DROP TABLE IF EXISTS public.videos CASCADE;
DROP TABLE IF EXISTS public.photos_locales CASCADE;
DROP TABLE IF EXISTS public.photos CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_edition_teaser_stickers CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_edition_teaser CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_edition_outline_stickers CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_edition_outline CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_archive_header_stickers CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_archive_header CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_album_board_stickers CASCADE;
DROP TABLE IF EXISTS public.pages_blocks_album_board CASCADE;
DROP TABLE IF EXISTS public.contributors_links CASCADE;
DROP TABLE IF EXISTS public.contributors CASCADE;
DROP TABLE IF EXISTS public.albums_locales CASCADE;
DROP TABLE IF EXISTS public.albums CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_edition_teaser_stickers CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_edition_teaser CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_edition_outline_stickers CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_edition_outline CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_archive_header_stickers CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_archive_header CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_album_board_stickers CASCADE;
DROP TABLE IF EXISTS public._pages_v_blocks_album_board CASCADE;
DROP TYPE IF EXISTS public.enum_videos_platform;
DROP TYPE IF EXISTS public.enum_videos_license;
DROP TYPE IF EXISTS public.enum_photos_license;
DROP TYPE IF EXISTS public.enum_pages_blocks_edition_teaser_stickers_size;
DROP TYPE IF EXISTS public.enum_pages_blocks_edition_teaser_stickers_position;
DROP TYPE IF EXISTS public.enum_pages_blocks_edition_teaser_mode;
DROP TYPE IF EXISTS public.enum_pages_blocks_edition_outline_stickers_size;
DROP TYPE IF EXISTS public.enum_pages_blocks_edition_outline_stickers_position;
DROP TYPE IF EXISTS public.enum_pages_blocks_edition_outline_photo_side;
DROP TYPE IF EXISTS public.enum_pages_blocks_archive_header_stickers_size;
DROP TYPE IF EXISTS public.enum_pages_blocks_archive_header_stickers_position;
DROP TYPE IF EXISTS public.enum_pages_blocks_album_board_stickers_size;
DROP TYPE IF EXISTS public.enum_pages_blocks_album_board_stickers_position;
DROP TYPE IF EXISTS public.enum_pages_appearance_skin;
DROP TYPE IF EXISTS public.enum_contributors_links_platform;
DROP TYPE IF EXISTS public.enum_contributors_default_license;
DROP TYPE IF EXISTS public.enum_albums_source;
DROP TYPE IF EXISTS public.enum_albums_platform;
DROP TYPE IF EXISTS public.enum_albums_kind;
DROP TYPE IF EXISTS public.enum_albums_default_license;
DROP TYPE IF EXISTS public.enum__pages_v_version_appearance_skin;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_edition_teaser_stickers_size;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_edition_teaser_stickers_position;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_edition_teaser_mode;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_edition_outline_stickers_size;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_edition_outline_stickers_position;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_edition_outline_photo_side;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_archive_header_stickers_size;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_archive_header_stickers_position;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_album_board_stickers_size;
DROP TYPE IF EXISTS public.enum__pages_v_blocks_album_board_stickers_position;
`))
}
