import http from "http";
import app from "./app.js";
import env from "./config/env.js";
import logger from "./utils/logger.js";
import { initializeSockets } from "./socket/socket.js";
import connectDB from "./config/db.config.js";

import matchService from "./services/match.service.js";
import { handleMatchConnection } from "./socket/handlers/match.handler.js";
// ----imports --------------

async function start() {
  try {

    await connectDB();
    const server = http.createServer(app);

    logger.info("Starting application");

    logger.info("Starting socket server");
    initializeSockets(server, handleMatchConnection);
    server.listen(env.PORT, () => {
      logger.success("Server listening", {
        port: env.PORT,
      });
    });

    await matchService.boot();
  } catch (err) {
    logger.error("Failed to start service", { err });
    process.exit(1);
  }
}

start();
