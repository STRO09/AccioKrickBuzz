/**
 * SimulationService: bowls deliveries for live matches.
 *
 * It owns WHEN a ball happens and saving it. Cricket rules live in engine/,
 * match lifecycle (start, innings switch, result) lives in match.service.js.
 *
 * Loop per match:  #schedule -> #tick -> step -> #schedule -> ...
 */
import repositories from "../db/provider.js";
import logger from "../utils/logger.js";
import { generateDelivery } from "../engine/deliveryGenerator.js";
import { applyDelivery } from "../engine/scoringEngine.js";
import { ensureBowler, isInningsOver, getCurrentOver } from "../engine/inningsState.js";
import { ballCreated } from "../socket/events/match.event.js";
import { simulationConfig } from "../config/simulation.config.js";

const { match: matchRepository, ball: ballRepository } = repositories;

class SimulationService {
    // One entry per running match: matchId -> { timer }
    #loops = new Map();
    // The ball currently being bowled: matchId -> promise
    #pending = new Map();

    // Hooks, replaced from outside. The defaults do nothing.
    onDelivery = async () => { }; // later: commentary and prediction scoring
    onInningsEnd = async () => null; // match.service: returns ms to wait, or null to stop

    /** Starts the loop. `delay` is used to finish an innings break after a restart. */
    start(matchId, delay = 0) {
        if (this.#loops.has(matchId)) return; // two loops would bowl twice as fast
        const loop = {};
        this.#loops.set(matchId, loop);
        this.#schedule(matchId, loop, delay);
    }

    /** Cancels the next ball. Await it to also wait for a ball already in flight. */
    async stop(matchId) {
        clearTimeout(this.#loops.get(matchId)?.timer);
        this.#loops.delete(matchId);
        await this.#pending.get(matchId)?.catch(() => { });
    }

    /** Used on server shutdown. */
    stopAll() {
        for (const matchId of [...this.#loops.keys()]) this.stop(matchId);
    }

    /**
     * One delivery: load -> simulate -> save -> publish.
     * Also used directly by the admin "step" action.
     * @returns {{ stop?: boolean, inningsOver?: boolean }}
     */
    step(matchId) {
        const ball = this.#bowl(matchId);
        this.#pending.set(matchId, ball);
        return ball;
    }

    async #bowl(matchId) {
        // 1. Load. The database is the source of truth.
        const match = await matchRepository.findMatchWithTeams(matchId);
        if (!match || match.status !== "live") return { stop: true };

        const { state, lastSeq, gameNo, teamA, teamB } = match.toObject();

        // Server died after the last ball but before the innings switch.
        if (isInningsOver(state)) return { inningsOver: true };

        // state holds only team ids; look up the full teams (with players).
        const teams = { [teamA._id]: teamA, [teamB._id]: teamB };
        const batting = teams[state.battingTeam];
        const bowling = teams[state.bowlingTeam];

        // 2. Simulate (no database here).
        // ensureBowler runs every ball but only acts when state.bowler is null,
        // i.e. at the start of an innings or right after an over ends.
        const ready = ensureBowler(state, bowling.players);
        const battingOrder = batting.players.map((p) => p._id);
        const { state: next, ball } = applyDelivery(
            ready,
            generateDelivery(),
            battingOrder,
        );

        /**
         * Capture the over context before updating the innings state.
         */
        const innings = state.innings;
        const over = getCurrentOver(state);

        /**
         * Count every delivery, including wides and no-balls.
         */
        const deliveriesInOver = (state.deliveriesInOver ?? 0) + 1;

        /**
         * An over ends after six legal deliveries.
         */
        const completedOver =
            next.legalBalls > state.legalBalls &&
            next.legalBalls % 6 === 0;

        const inningsOver = isInningsOver(next);
        const overEnded = completedOver || inningsOver;

        /**
         * Reset the delivery counter when the over or innings ends.
         */
        next.deliveriesInOver = overEnded ? 0 : deliveriesInOver;

        const data = {
            ...this.#withNames(ball, [...batting.players, ...bowling.players]),
            matchId,
            gameNo,
            seq: lastSeq + 1,
        };

        /**
         * Save match state and ball together.
         */
        const saved = await matchRepository.withTransaction(async (session) => {
            const updated = await matchRepository.commitDelivery(
                matchId,
                { lastSeq, gameNo },
                next,
                session,
            );

            return updated
                ? ballRepository.create(data, { session })
                : null;
        });

        if (!saved) return {};

        /**
         * Notify subscribers only after successful persistence.
         */
        this.#announce(matchId, saved.toObject(), {
            overEnded,
            inningsOver,
            innings,
            over,
            gameNo,
        });

        return { inningsOver };
    }

    // The engine works with player ids; add names for the feed and replay.
    #withNames(ball, players) {
        const names = new Map(players.map((p) => [String(p._id), p.name]));
        const snap = (id) => ({ id, name: names.get(String(id)) });

        return {
            ...ball,
            striker: snap(ball.striker),
            nonStriker: snap(ball.nonStriker),
            bowler: snap(ball.bowler),
            ...(ball.wicket && {
                wicket: { type: ball.wicket.type, playerOut: snap(ball.wicket.playerOut) },
            }),
        };
    }

    // Deliberately not awaited: slow commentary must never delay the next ball.
    #announce(matchId, ball, context) {
        const message = { ...ball, type: "ball" };

        // Publish the saved delivery to connected fans.
        Promise.resolve()
            .then(() => ballCreated(matchId, message))
            .catch((error) =>
                logger.error("Ball publish failed", {
                    matchId,
                    error: error.message,
                }),
            );

        // Process prediction scoring independently of WebSocket delivery.
        Promise.resolve()
            .then(() => this.onDelivery(message, context))
            .catch((error) =>
                logger.error("Delivery listener failed", {
                    matchId,
                    error: error.message,
                }),
            );
    }

    // setTimeout, not setInterval: the next ball is queued only after this one finishes.
    #schedule(matchId, loop, delay) {
        loop.timer = setTimeout(() => this.#tick(matchId, loop), delay);
    }

    // One turn of the loop: bowl, then decide how long to wait.
    async #tick(matchId, loop) {
        const startedAt = Date.now();
        const { intervalMs } = simulationConfig(matchId);
        let wait = intervalMs; // also the retry delay if something throws

        try {
            const result = await this.step(matchId);
            if (result.stop) wait = null;
            else if (result.inningsOver) wait = await this.onInningsEnd(matchId);
            else wait = Math.max(0, intervalMs - (Date.now() - startedAt)); // subtract work time
        } catch (error) {
            logger.error("Simulation tick failed", { matchId, error: error.message });
        }

        if (this.#loops.get(matchId) !== loop) return; // stopped or restarted while we worked
        if (wait === null) this.#loops.delete(matchId);
        else this.#schedule(matchId, loop, wait);
    }
}

export default new SimulationService();