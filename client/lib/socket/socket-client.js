import SocketIOClient from "./socketio.client";
import WsClient from "./ws.client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL;
const clients = { socketio: SocketIOClient, ws: WsClient };
const Client = clients[process.env.NEXT_PUBLIC_SOCKET_PROVIDER ?? "socketio"];

let sharedSocket = null;

/** Creates a new isolated connection. */
export function createSocket(options = {}) {
  if (typeof window === "undefined") return null;
  return new Client(SOCKET_URL, options);
}

/** Returns the shared connection. */
export function getSocket(options = {}) {
  sharedSocket ??= createSocket(options);
  return sharedSocket;
}

/** Disconnects and clears the shared connection. */
export function destroySharedSocket() {
  sharedSocket?.disconnect();
  sharedSocket = null;
}