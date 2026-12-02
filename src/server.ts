import { createServer } from "node:http";
import { createHandler } from "./app.js";

const port = Number(process.env.PORT ?? 3000);
const apiKey = process.env.API_KEY ?? "";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

const server = createServer(createHandler({ apiKey }));
server.listen(port, "0.0.0.0", () => {
  console.log(`Agentplace Store API listening on port ${port}`);
});

const shutdown = (signal: string) => {
  console.log(`${signal} received; shutting down gracefully.`);
  server.close((error) => {
    if (error) {
      console.error(error);
      process.exitCode = 1;
    }
  });
};
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
