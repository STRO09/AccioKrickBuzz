// Wire format: { type: <event>, ...payload }. Payloads must be plain objects.
import { randomUUID } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";

import SocketProvider from "./provider.interface.js";
import Connection from "./connection.js";
import RoomRegistry from "./room-registry.js";

class WsProvider extends SocketProvider {
  #wss = null;
  #heartbeat = null;
  #registry = new RoomRegistry();

  initialize(server, { path = "/ws", heartbeatMs = 30_000 } = {}) {
    if (this.#wss) return;
    this.#wss = new WebSocketServer({ server, path });

    this.#wss.on("connection", (socket, request) => {
      const connection = new Connection({
        id: randomUUID(),
        query: Object.fromEntries(new URL(request.url, "http://localhost").searchParams),
        write: (event, payload) => {
          if (socket.readyState !== WebSocket.OPEN) return;
          socket.send(JSON.stringify({ ...payload, type: event }));
        },
        close: () => socket.close(),
      });

      socket.isAlive = true;
      socket.on("pong", () => (socket.isAlive = true));
      socket.on("error", () => socket.terminate());
      socket.on("close", (code) => connection.closed(code));
      socket.on("message", (data) => {
        try {
          const { type, ...payload } = JSON.parse(data);
          connection.receive(type, payload);
        } catch {
          // ignore malformed messages
        }
      });

      this.#registry.add(connection);
      socket.connection = connection;
    });

    // Drop clients that stopped answering.
    this.#heartbeat = setInterval(() => {
      for (const socket of this.#wss.clients) {
        if (!socket.isAlive) socket.terminate();
        else {
          socket.isAlive = false;
          socket.ping();
        }
      }
    }, heartbeatMs);
  }

  onConnection(handler) {
    this.#ensureInitialized();
    // Runs after the listener in initialize(), which created the Connection.
    this.#wss.on("connection", (socket) => handler(socket.connection));
  }

  emit(event, payload) {
    this.#registry.emit(event, payload);
  }

  emitToRoom(room, event, payload) {
    this.#registry.emitToRoom(room, event, payload);
  }

  join(connection, room) {
    this.#registry.join(connection, room);
  }

  leave(connection, room) {
    this.#registry.leave(connection, room);
  }

  #ensureInitialized() {
    if (!this.#wss) {
      throw new Error("Socket provider has not been initialized.");
    }
  }

  close() {
    if (!this.#wss) return;
    clearInterval(this.#heartbeat);
    for (const socket of this.#wss.clients) socket.terminate();
    this.#wss.close();
    this.#wss = null;
  }
}

export default new WsProvider();
