/** Tracks connections and rooms. Shared by the providers. */
export default class RoomRegistry {
    #rooms = new Map();
    #connections = new Set();

    add(connection) {
        this.#connections.add(connection);
        connection.onClose(() => {
            this.#connections.delete(connection);
            for (const room of [...connection.rooms]) this.leave(connection, room);
        });
    }

    join(connection, room) {
        if (!this.#rooms.has(room)) this.#rooms.set(room, new Set());
        this.#rooms.get(room).add(connection);
        connection.rooms.add(room);
    }

    leave(connection, room) {
        const members = this.#rooms.get(room);
        members?.delete(connection);
        if (!members?.size) this.#rooms.delete(room);
        connection.rooms.delete(room);
    }

    emit(event, payload) {
        for (const connection of this.#connections) connection.deliver(event, payload);
    }

    emitToRoom(room, event, payload) {
        for (const connection of this.#rooms.get(room) ?? []) connection.deliver(event, payload);
    }
}