import socketProvider from "./providers/provider.js";
import logger from "../utils/logger.js";

/**
 * @param server  Node HTTP server
 * @param handler (connection) => void, the project-specific part
 * @param options passed to the provider (path, cors...)
 */
export function initializeSockets(server, handler, options) {
  socketProvider.initialize(server, options);

  socketProvider.onConnection(async (connection) => {
    logger.info("Socket connected", { socketId: connection.id });
    connection.onClose((reason) => {
      logger.info("Socket disconnected", { socketId: connection.id, reason });
    });

    try {
      await handler?.(connection);
    } catch (error) {
      logger.error(error, { socketId: connection.id, context: "Socket handler" });
      connection.close();
    }
  });

  logger.success("Socket server initialized");
}