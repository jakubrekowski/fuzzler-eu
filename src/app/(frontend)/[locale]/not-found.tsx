import LocalizedNotFound from '@/components/LocalizedNotFound'

// Server wrapper: exporting the client component directly as `not-found` trips the RSC client
// manifest ("Could not find the module … not-found.tsx#default").
export default function NotFound() {
  return <LocalizedNotFound />
}
