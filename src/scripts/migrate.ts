/**
 * Production migration runner (Railway pre-deploy command).
 *
 * The production image only ships Next's standalone output: no Payload CLI and no `src/`.
 * This script is bundled at build time (`bun run build:migrate` → `dist/migrate.mjs`) with the
 * Payload config and the migration list compiled in, and runs with `node migrate.mjs` before
 * the new deployment takes traffic. A failing migration fails the deploy and the previous
 * deployment keeps serving.
 */
import { getPayload } from 'payload'

import config from '../payload.config'
import { migrations } from '../migrations'

const run = async () => {
  const payload = await getPayload({ config })

  // A `dev` row means someone synced this database with dev push. Migrations would then try to
  // re-create tables that already exist (Payload's interactive prompt can't be answered here).
  const { docs: devPush } = await payload.find({
    collection: 'payload-migrations',
    where: { batch: { equals: -1 } },
    limit: 1,
    depth: 0,
  })
  if (devPush.length) {
    throw new Error(
      'Database was synced with dev push (payload_migrations has batch -1). Reconcile the migration history before migrating.',
    )
  }

  await payload.db.migrate({
    migrations: migrations as unknown as NonNullable<Parameters<typeof payload.db.migrate>[0]>['migrations'],
  })
  payload.logger.info('Migrations up to date')
}

run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
