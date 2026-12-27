/** One client, with the same API whichever library is underneath. */
export default class Connection {
    #write;
    #close;
    #pending = null;
    #listeners = new Map();
    #closeHandlers = [];
    rooms = new Set();

    constructor({ id, query, write, close }) {
        this.id = id;
        this.query = query; // plain object from the connection URL
        this.#write = write;
        this.#close = close;
    }

    on(event, handler) {
        this.#listeners.set(event, [...(this.#listeners.get(event) ?? []), handler]);
    }

    onClose(handler) {
        this.#closeHandlers.push(handler);
    }

    /** Send now, even while held. */
    send(event, payload) {
        this.#write(event, payload);
    }

    /** Used for broadcasts, so they can be held. */
    deliver(event, payload) {
        if (this.#pending) this.#pending.push([event, payload]);
        else this.#write(event, payload);
    }

    /** Buffer broadcasts, e.g. while sending history. */
    hold() {
        this.#pending = [];
    }

    release(shouldSend = () => true) {
        for (const [event, payload] of this.#pending ?? []) {
            if (shouldSend(event, payload)) this.#write(event, payload);
        }
        this.#pending = null;
    }

    close() {
        this.#close();
    }

    // Called by providers only.
    receive(event, payload) {
        for (const handler of this.#listeners.get(event) ?? []) handler(payload);
    }

    closed(reason) {
        for (const handler of this.#closeHandlers) handler(reason);
    }
}