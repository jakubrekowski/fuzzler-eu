# Pinned: Bun 1.5.0 fails to bundle Lexical's top-level await as cjs (build:migrate, build:media).
FROM oven/bun:1.4.5-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json bun.lock* ./
RUN \
  if [ -f bun.lock ]; then bun install --frozen-lockfile; \
  else bun install; \
  fi


# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
# ENV NEXT_TELEMETRY_DISABLED 1

# Site URL for robots.txt and sitemap.xml, which next-sitemap writes at build time (postbuild).
# Railway passes the service variable as a build arg. ARG only: an empty ENV would be inlined by Next.
ARG NEXT_PUBLIC_SERVER_URL
RUN bun run build
# Self-contained migration runner for the Railway pre-deploy command (see .railway/railway.ts)
RUN bun run build:migrate
# Media file maintenance (src/scripts/media.ts)
RUN bun run build:media

# Production image. Next's standalone server is a Node.js server; running it
# with Node also preserves Payload's dynamic dependency resolution.
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
# Uploaded files (Payload media and stickers). Railway mounts the service volume here.
ENV STORAGE_DIR=/.data
# Uncomment the following line in case you want to disable telemetry during runtime.
# ENV NEXT_TELEMETRY_DISABLED 1

RUN apk add --no-cache libc6-compat
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
RUN mkdir -p /.data && chown nextjs:nodejs /.data

# Remove this line if you do not have this folder
COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/dist/migrate.cjs ./migrate.cjs
COPY --from=builder --chown=nextjs:nodejs /app/dist/media.cjs ./media.cjs

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# server.js is created by next build from the standalone output
# https://nextjs.org/docs/pages/api-reference/next-config-js/output
# media.cjs first copies upload files still missing from the volume out of the old GCS bucket
# (a no-op without GCS_BUCKET). It never blocks the server from starting.
CMD ["sh", "-c", "node media.cjs sync-gcs; exec node server.js"]
