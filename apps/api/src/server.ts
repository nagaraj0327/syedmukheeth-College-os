import { createApp } from "./app";
import { env } from "./env";

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`🚀 CollegeOS API listening on http://localhost:${env.port}`);
  console.log(`   Environment: ${env.nodeEnv}`);
});

// Graceful shutdown.
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    console.log(`\n${signal} received, shutting down…`);
    server.close(() => process.exit(0));
  });
}
