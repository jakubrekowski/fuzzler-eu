import { defineRailway, github, postgres, preserve, project, service, volume } from "railway/iac";

export default defineRailway(() => {
  const Postgres = postgres("Postgres", { region: "europe-west4-drams3a" });
  Postgres.networking = { privateNetworkEndpoint: "postgres", tcpProxies: { "5432": {} } };
  const postgresVolume = volume("postgres-volume", { alerts: { usage: { "100": {}, "80": {}, "95": {} } }, allowOnlineResize: true, region: "europe-west4-drams3a", sizeMB: 5000 });

  // Uploaded media and stickers (STORAGE_DIR=/.data in the Dockerfile).
  const uploadsVolume = volume("uploads", { region: "europe-west4-drams3a", sizeMB: 5000, allowOnlineResize: true, alerts: { usage: { "80": {}, "95": {} } } });

  const fuzzlerWeb = service("fuzzler-web", {
    source: github("jakubrekowski/fuzzler-eu", { branch: "main", checkSuites: false }),
    // The Dockerfile builds Next's standalone server plus `migrate.cjs` (src/scripts/migrate.ts).
    build: { buildEnvironment: "V3", builder: "DOCKERFILE", dockerfilePath: "Dockerfile" },
    // Payload migrations run in the new image before it takes traffic. A failed migration fails
    // the deploy and the previous deployment keeps serving.
    preDeploy: "node migrate.cjs",
    // Switch traffic only once the new server responds (src/app/(frontend)/api/health).
    healthcheck: "/api/health",
    healthcheckTimeout: 300,
    // One replica: a volume attaches to a single instance (and deploys briefly stop the old one).
    replicas: { "europe-west4-drams3a": 1 },
    volumeMounts: { "/.data": uploadsVolume },
    domains: ["fuzzler.social"],
    env: { CRON_SECRET: preserve(), DATABASE_URL: preserve(), GCS_BUCKET: preserve(), GCS_CREDENTIALS: preserve(), GCS_PROJECT_ID: preserve(), NEXT_PUBLIC_SERVER_URL: preserve(), PAYLOAD_SECRET: preserve(), PREVIEW_SECRET: preserve(),
      // Railway mounts volumes as root; the image runs as the `nextjs` user otherwise.
      RAILWAY_RUN_UID: "0" },
  });

  return project("fuzzler-social", {
    variables: { managed: true },
    resources: [fuzzlerWeb, uploadsVolume, Postgres, postgresVolume],
  });
});
