import * as migration_20260508_231608_initial from './20260508_231608_initial'
import * as migration_20260510_165012 from './20260510_165012'
import * as migration_20260510_165125_init from './20260510_165125_init'
import * as migration_20260510_182919_image from './20260510_182919_image'
import * as migration_20260525_post_excerpts from './20260525_post_excerpts'
import * as migration_20260525_category_badge_color from './20260525_category_badge_color'
import * as migration_20260525_post_credit_note from './20260525_post_credit_note'
import * as migration_20260525_event_banner_block from './20260525_event_banner_block'
import * as migration_20260525_crew_list_block from './20260525_crew_list_block'
import * as migration_20260527_site_settings_global from './20260527_site_settings_global'
import * as migration_20260527_post_sidebar_and_header_cta from './20260527_post_sidebar_and_header_cta'
import * as migration_20260527_header_post_cta_link_appearance from './20260527_header_post_cta_link_appearance'
import * as migration_20260718_recommended_organizations_block from './20260718_recommended_organizations_block'
import * as migration_20260718_recommended_organizations_link_label from './20260718_recommended_organizations_link_label'
import * as migration_20260718_gallery_block from './20260718_gallery_block'
import * as migration_20260809_public_api_sources from './20260809_public_api_sources'
import * as migration_20261205_site_settings_theme from './20261205_site_settings_theme'
import * as migration_20261206_remove_post_sidebar_cta from './20261206_remove_post_sidebar_cta'
import * as migration_20261207_post_seasons from './20261207_post_seasons'
import * as migration_20261208_telegram_stickers from './20261208_telegram_stickers'
import * as migration_20261209_dashboard_interactive_map from './20261209_dashboard_interactive_map'
import * as migration_20261210_localization from './20261210_localization'
import * as migration_20261211_site_languages from './20261211_site_languages'
import * as migration_20261212_json_ld from './20261212_json_ld'
import * as migration_20261213_payload_3_94 from './20261213_payload_3_94'
import * as migration_20261214_storage_object_key from './20261214_storage_object_key'
import * as migration_20261215_listing_meta from './20261215_listing_meta'
import * as migration_20261216_crew_purple from './20261216_crew_purple'
import * as migration_20261217_edition_archive from './20261217_edition_archive'
import * as migration_20261218_archive_hero from './20261218_archive_hero'
import * as migration_20261219_album_previews from './20261219_album_previews'
import * as migration_20261220_season_cover from './20261220_season_cover'
import * as migration_20261228_edition_posts_block from './20261228_edition_posts_block'

export const migrations = [
  {
    up: migration_20260508_231608_initial.up,
    down: migration_20260508_231608_initial.down,
    name: '20260508_231608_initial',
  },
  {
    up: migration_20260510_165012.up,
    down: migration_20260510_165012.down,
    name: '20260510_165012',
  },
  {
    up: migration_20260510_165125_init.up,
    down: migration_20260510_165125_init.down,
    name: '20260510_165125_init',
  },
  {
    up: migration_20260510_182919_image.up,
    down: migration_20260510_182919_image.down,
    name: '20260510_182919_image',
  },
  {
    up: migration_20260525_post_excerpts.up,
    down: migration_20260525_post_excerpts.down,
    name: '20260525_post_excerpts',
  },
  {
    up: migration_20260525_category_badge_color.up,
    down: migration_20260525_category_badge_color.down,
    name: '20260525_category_badge_color',
  },
  {
    up: migration_20260525_post_credit_note.up,
    down: migration_20260525_post_credit_note.down,
    name: '20260525_post_credit_note',
  },
  {
    up: migration_20260525_event_banner_block.up,
    down: migration_20260525_event_banner_block.down,
    name: '20260525_event_banner_block',
  },
  {
    up: migration_20260525_crew_list_block.up,
    down: migration_20260525_crew_list_block.down,
    name: '20260525_crew_list_block',
  },
  {
    up: migration_20260527_site_settings_global.up,
    down: migration_20260527_site_settings_global.down,
    name: '20260527_site_settings_global',
  },
  {
    up: migration_20260527_post_sidebar_and_header_cta.up,
    down: migration_20260527_post_sidebar_and_header_cta.down,
    name: '20260527_post_sidebar_and_header_cta',
  },
  {
    up: migration_20260527_header_post_cta_link_appearance.up,
    down: migration_20260527_header_post_cta_link_appearance.down,
    name: '20260527_header_post_cta_link_appearance',
  },
  {
    up: migration_20260718_recommended_organizations_block.up,
    down: migration_20260718_recommended_organizations_block.down,
    name: '20260718_recommended_organizations_block',
  },
  {
    up: migration_20260718_recommended_organizations_link_label.up,
    down: migration_20260718_recommended_organizations_link_label.down,
    name: '20260718_recommended_organizations_link_label',
  },
  {
    up: migration_20260718_gallery_block.up,
    down: migration_20260718_gallery_block.down,
    name: '20260718_gallery_block',
  },
  {
    up: migration_20260809_public_api_sources.up,
    down: migration_20260809_public_api_sources.down,
    name: '20260809_public_api_sources',
  },
  {
    up: migration_20261205_site_settings_theme.up,
    down: migration_20261205_site_settings_theme.down,
    name: '20261205_site_settings_theme',
  },
  {
    up: migration_20261206_remove_post_sidebar_cta.up,
    down: migration_20261206_remove_post_sidebar_cta.down,
    name: '20261206_remove_post_sidebar_cta',
  },
  {
    up: migration_20261207_post_seasons.up,
    down: migration_20261207_post_seasons.down,
    name: '20261207_post_seasons',
  },
  {
    up: migration_20261208_telegram_stickers.up,
    down: migration_20261208_telegram_stickers.down,
    name: '20261208_telegram_stickers',
  },
  {
    up: migration_20261209_dashboard_interactive_map.up,
    down: migration_20261209_dashboard_interactive_map.down,
    name: '20261209_dashboard_interactive_map',
  },
  {
    up: migration_20261210_localization.up,
    down: migration_20261210_localization.down,
    name: '20261210_localization',
  },
  {
    up: migration_20261211_site_languages.up,
    down: migration_20261211_site_languages.down,
    name: '20261211_site_languages',
  },
  {
    up: migration_20261212_json_ld.up,
    down: migration_20261212_json_ld.down,
    name: '20261212_json_ld',
  },
  {
    up: migration_20261213_payload_3_94.up,
    down: migration_20261213_payload_3_94.down,
    name: '20261213_payload_3_94',
  },
  {
    up: migration_20261214_storage_object_key.up,
    down: migration_20261214_storage_object_key.down,
    name: '20261214_storage_object_key',
  },
  {
    up: migration_20261215_listing_meta.up,
    down: migration_20261215_listing_meta.down,
    name: '20261215_listing_meta',
  },
  {
    up: migration_20261216_crew_purple.up,
    down: migration_20261216_crew_purple.down,
    name: '20261216_crew_purple',
  },
  {
    up: migration_20261217_edition_archive.up,
    down: migration_20261217_edition_archive.down,
    name: '20261217_edition_archive',
  },
  {
    up: migration_20261218_archive_hero.up,
    down: migration_20261218_archive_hero.down,
    name: '20261218_archive_hero',
  },
  {
    up: migration_20261219_album_previews.up,
    down: migration_20261219_album_previews.down,
    name: '20261219_album_previews',
  },
  {
    up: migration_20261220_season_cover.up,
    down: migration_20261220_season_cover.down,
    name: '20261220_season_cover',
  },
  {
    up: migration_20261228_edition_posts_block.up,
    down: migration_20261228_edition_posts_block.down,
    name: '20261228_edition_posts_block',
  },
]
