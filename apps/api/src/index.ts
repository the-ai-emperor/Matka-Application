import { serve } from "@hono/node-server";
import { logger } from "@repo/core/logger";
import { loadLocalEnv } from "./lib/load-env";

loadLocalEnv();

const { app } = await import("./app");

const port = 3004;

const server = serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    logger.info("api.started", { port: info.port });
    console.log(`API server listening on http://localhost:${info.port}`);
  },
);

const shutdown = (signal: string) => {
  logger.info("api.shutdown", { signal });
  server.close(() => {
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
