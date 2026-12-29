import socketProvider from "../providers/provider.js";

export const MATCH_EVENTS = Object.freeze({ BALL: "ball", UPDATE: "match:update" });

export const toMatchUpdate = (match) => ({
    matchId: match._id,
    status: match.status,
    paused: match.paused,
    gameNo: match.gameNo,
    result: match.result ?? null,
});

export function ballCreated(matchId, ball) {
    socketProvider.emitToRoom(matchId, MATCH_EVENTS.BALL, ball);
}

export function matchUpdated(match) {
    socketProvider.emitToRoom(match._id, MATCH_EVENTS.UPDATE, toMatchUpdate(match));
}