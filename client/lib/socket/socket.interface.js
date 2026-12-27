/**
 * Abstract contract for socket clients. No logic lives here.
 *
 * Events "connect" and "disconnect" are fired by every implementation.
 *
 * @abstract
 */
export default class SocketClient {
    /** @returns {boolean} */
    get connected() {
        throw new Error("Method not implemented.");
    }

    /** Open the connection. */
    connect() {
        throw new Error("Method not implemented.");
    }

    /** Close the connection and stop reconnecting. */
    disconnect() {
        throw new Error("Method not implemented.");
    }

    /** @param {string} event @param {Function} handler */
    on(event, handler) {
        throw new Error("Method not implemented.");
    }

    /** Remove one handler, or all for the event. */
    off(event, handler) {
        throw new Error("Method not implemented.");
    }

    /** @param {string} event @param {Object} payload */
    emit(event, payload) {
        throw new Error("Method not implemented.");
    }
}