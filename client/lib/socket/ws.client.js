import SocketClient from "./socket.interface";

export default class WsClient extends SocketClient {
    #url;
    #path;
    #query;
    #ws = null;
    #timer = null;
    #attempts = 0;
    #connected = false;
    #listeners = new Map();

    constructor(url, { path = "/ws", query } = {}) {
        super();
        this.#url = url || (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
        this.#path = path;
        this.#query = query;
    }

    get connected() {
        return this.#connected;
    }

    connect() {
        if (this.#ws) return;
        globalThis.window?.addEventListener("online", this.#reopen);
        clearTimeout(this.#timer);
        this.#open();
    }

    disconnect() {
        globalThis.window?.removeEventListener("online", this.#reopen);
        clearTimeout(this.#timer);
        this.#drop();
    }

    on(event, handler) {
        if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
        this.#listeners.get(event).add(handler);
    }

    off(event, handler) {
        if (handler) this.#listeners.get(event)?.delete(handler);
        else this.#listeners.delete(event);
    }

    emit(event, payload) {
        if (this.#connected) this.#ws.send(JSON.stringify({ ...payload, type: event }));
    }

    #fire(event, payload) {
        this.#listeners.get(event)?.forEach((handler) => handler(payload));
    }

    #open() {
        const target = new URL(this.#path, this.#url.replace(/^http/, "ws"));
        const query = typeof this.#query === "function" ? this.#query() : this.#query;
        for (const [key, value] of Object.entries(query ?? {})) target.searchParams.set(key, value);

        this.#ws = new WebSocket(target);
        this.#ws.onopen = () => {
            this.#attempts = 0;
            this.#connected = true;
            this.#fire("connect");
        };
        this.#ws.onmessage = ({ data }) => {
            const message = JSON.parse(data);
            this.#fire(message.type, message);
        };
        this.#ws.onclose = () => {
            this.#drop();
            this.#timer = setTimeout(() => this.#open(), Math.min(1000 * 2 ** this.#attempts++, 10_000));
        };
    }

    #drop() {
        if (!this.#ws) return;
        this.#ws.onopen = this.#ws.onmessage = this.#ws.onclose = null;
        this.#ws.close();
        this.#ws = null;
        if (this.#connected) {
            this.#connected = false;
            this.#fire("disconnect");
        }
    }

    // Replace a possibly dead socket as soon as the browser is back online.
    #reopen = () => {
        clearTimeout(this.#timer);
        this.#drop();
        this.#open();
    };
}