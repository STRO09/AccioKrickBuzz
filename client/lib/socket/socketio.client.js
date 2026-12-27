import { io } from "socket.io-client";

import SocketClient from "./client.interface";

export default class SocketIOClient extends SocketClient {
    #socket;

    constructor(url, { query, ...options } = {}) {
        super();
        const resolve = () => (typeof query === "function" ? query() : query);
        this.#socket = io(url, { ...options, autoConnect: false, query: resolve() });

        // Refresh the query before each reconnect (e.g. a newer `since`).
        this.#socket.io.on("reconnect_attempt", () => (this.#socket.io.opts.query = resolve()));
    }

    get connected() {
        return this.#socket.connected;
    }

    connect() {
        this.#socket.connect();
    }

    disconnect() {
        this.#socket.disconnect();
    }

    on(event, handler) {
        this.#socket.on(event, handler);
    }

    off(event, handler) {
        this.#socket.off(event, handler);
    }

    emit(event, payload) {
        this.#socket.emit(event, payload);
    }
}