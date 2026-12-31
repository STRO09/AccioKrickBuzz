import socketProvider from "../providers/provider.js";

export const CHAT_EVENTS = Object.freeze({ MESSAGE: "chat:message" });

export function chatMessageCreated(message) {
    socketProvider.emitToRoom(message.matchId, CHAT_EVENTS.MESSAGE, message);
}