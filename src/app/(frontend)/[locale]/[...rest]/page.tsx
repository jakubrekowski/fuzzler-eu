import { notFound } from 'next/navigation'

/** Unknown nested paths render the localized 404 (inside the `[locale]` layout). */
export default function CatchAll() {
  notFound()
}
