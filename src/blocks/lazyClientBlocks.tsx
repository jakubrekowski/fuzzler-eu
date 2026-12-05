'use client'

/**
 * Code-split entry points for the interactive (client) blocks.
 *
 * `next/dynamic` only splits chunks when it is called from a client module — called from a
 * server component, the chunks are still emitted as entry scripts of every page. Keeping the
 * dynamic imports here means a page downloads e.g. Radix (Form), Prism (Code) or the Schedule
 * grid only when it actually renders that block. Blocks are still server-side rendered.
 */
import dynamic from 'next/dynamic'

export const FormBlock = dynamic(() => import('./Form/Component').then((m) => m.FormBlock))

export const ScheduleBlockComponent = dynamic(() =>
  import('./Schedule/Component').then((m) => m.ScheduleBlockComponent),
)

export const CountdownBlockComponent = dynamic(() =>
  import('./Countdown/Component').then((m) => m.CountdownBlockComponent),
)

export const FAQBlockComponent = dynamic(() =>
  import('./FAQ/Component').then((m) => m.FAQBlockComponent),
)

export const EventBannerBlockComponent = dynamic(() =>
  import('./EventBanner/Component').then((m) => m.EventBannerBlockComponent),
)

export const RecommendedOrganizationsBlockComponent = dynamic(() =>
  import('./RecommendedOrganizations/Component').then(
    (m) => m.RecommendedOrganizationsBlockComponent,
  ),
)

export const GalleryClient = dynamic(() =>
  import('./Gallery/Component.client').then((m) => m.GalleryClient),
)

export const Code = dynamic(() => import('./Code/Component.client').then((m) => m.Code))
