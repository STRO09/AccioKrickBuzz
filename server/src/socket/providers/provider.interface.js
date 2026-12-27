/**
 * Abstract contract for socket providers.
 *
 * Socket providers encapsulate real-time communication
 * implementations.
 *
 * Implementations may use:
 *
 * - Socket.IO
 * - ws
 *
 * Application services should depend on this contract
 * rather than directly interacting with a specific
 * socket library.
 *
 * @abstract
 */
export default class SocketProvider {
  /**
   * Initialize the socket server.
   *
   * @abstract
   *
   * @param {import("http").Server} server
   *
   * @returns {void}
   */
  initialize(server, options) {
    throw new Error("Method not implemented.");
  }

  /**
   * Register a connection handler.
   *
   * @abstract
   *
   * @param {function} handler
   *
   * @returns {void}
   */

  onConnection(handler) {
    throw new Error("Method not implemented.");
  }

  /**
   * Emit an event.
   *
   * @abstract
   *
   * @param {string} event
   *
   * @param {*} payload
   *
   * @returns {void}
   */
  emit(event, payload) {
    throw new Error("Method not implemented.");
  }

  /**
   * Emit an event to a specific room.
   *
   * @abstract
   *
   * @param {string} room
   *
   * @param {string} event
   *
   * @param {*} payload
   *
   * @returns {void}
   */
  emitToRoom(room, event, payload) {
    throw new Error("Method not implemented.");
  }

  /**
   * Add a connection to a room.
   *
   * @abstract
   * @param {import("./connection.js").default} connection
   * @param {string} room
   * @returns {void}
   */
  join(connection, room) {
    throw new Error("Method not implemented.");
  }

  /**
   * Remove a connection from a room.
   *
   * @abstract
   * @param {import("./connection.js").default} connection
   * @param {string} room
   * @returns {void}
   */
  leave(connection, room) {
    throw new Error("Method not implemented.");
  }

  /**
   * Shut the socket server down.
   *
   * @abstract
   * @returns {void}
   */
  close() {
    throw new Error("Method not implemented.");
  }
}
