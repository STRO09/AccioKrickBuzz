// CricBuzz only. Leave this out of the template.
import socketProvider from "../providers/provider.js";
import repositories from "../../db/provider.js";
import { MATCH_EVENTS, toMatchUpdate } from "../events/match.event.js";

const { ball: ballRepository, match: matchRepository } = repositories;

/** ?matchId=<id>&since=<seq> */
export async function handleMatchConnection(connection) {
    const { matchId, since } = connection.query;
    if (!matchId) return connection.close();

    connection.hold(); // no live ball may overtake the replay
    socketProvider.join(connection, matchId);
    let lastSeq = 0;

    if (since !== undefined) {
        const missed = await ballRepository.findBallsAfterSequence(matchId, Number(since) || 0);
        for (const ball of missed) {
            connection.send("ball", ball.toObject());
            lastSeq = ball.seq;
        }
    }

    connection.release((event, payload) => event !== "ball" || payload.seq > lastSeq);

    const match = await matchRepository.findById(matchId);
    if (match) connection.send(MATCH_EVENTS.UPDATE, toMatchUpdate(match));
}