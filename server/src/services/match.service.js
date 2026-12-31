import repositories from "../db/provider.js";
import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";
import { getScheduledAtRange } from "../utils/DateTimeFormat.js";
import simulationService from "./simulation.service.js";
import predictionService from "./prediction.service.js";
import { createInnings } from "../engine/inningsState.js";
import { calculateResult } from "../engine/resultCalculator.js";
import { matchUpdated } from "../socket/events/match.event.js";
import { simulationConfig } from "../config/simulation.config.js";

const { match: matchRepository, ball: ballRepository } = repositories;
const DEMO_ID = "demo";
const ACTIONS = ["start", "pause", "step", "reset"];

class MatchService {
    #scheduler;

    #lastPredictionRecovery = 0;

    constructor() {
        simulationService.onInningsEnd = (matchId) => this.finishInnings(matchId);
    }

    /** Call once at boot: resumes live matches, then starts due ones. */
    async boot() {

        /**
         * Recover completed overs that may have missed prediction scoring        
         * during the previous process lifetime.        
         */
        await predictionService.recoverUnscored();
        this.#lastPredictionRecovery = Date.now();

        for (const match of await matchRepository.findLiveMatches()) {
            if (match.paused) continue;
            simulationService.start(match._id, Math.max(0, (match.resumeAt ?? 0) - Date.now()));
        }

        let busy = false;
        this.#scheduler = setInterval(async () => {
            if (busy) return;
            busy = true;
            try {
                if (Date.now() - this.#lastPredictionRecovery >= 30_000) {
                    this.#lastPredictionRecovery = Date.now();

                    await predictionService.recoverUnscored();
                }
                await this.#startDueMatches();
            } catch (error) {
                logger.error("Match scheduler failed", { error: error.message });
            } finally {
                busy = false;
            }
        }, 1000);
    }

    shutdown() {
        clearInterval(this.#scheduler);
        simulationService.stopAll();
    }

    /** Live first, then upcoming, then completed. */
    async list({ date } = {}) {
        const scheduledAt = date == null
            ? undefined : getScheduledAtRange(date);

        return matchRepository.findMatches({ scheduledAt });
    }

    /**
     * Retrieve a match with its teams.
     */
    getById(matchId) {
        return this.#getMatch(matchId);
    }

    /** Every delivery after `since`, in order. */
    async ballsSince(matchId, since) {
        await this.#getMatch(matchId); // 404 if unknown
        return ballRepository.findBallsAfterSequence(matchId, since);
    }

    /** Innings break, or result (and restart for the demo). */
    async finishInnings(matchId) {
        const match = await this.#getMatch(matchId);
        const { state, firstInnings, teamA, teamB } = match.toObject();
        const { intervalMs, breakMs } = simulationConfig(matchId);

        if (state.innings === 1) {
            const chase = createInnings({
                innings: 2,
                battingTeam: teamB,
                bowlingTeam: teamA,
                target: state.runs + 1,
            });
            await this.#update(matchId, {
                $set: { firstInnings: state, state: chase, resumeAt: new Date(Date.now() + breakMs) },
            });
            return breakMs || intervalMs;
        }

        const names = { [teamA._id]: teamA.name, [teamB._id]: teamB.name };
        const { text: result } = calculateResult(firstInnings, state, names);

        if (matchId === DEMO_ID) {
            await this.#begin(match, { $inc: { gameNo: 1 } }, { result });
            return intervalMs;
        }

        await this.#update(matchId, { $set: { status: "completed", result } });
        return null;
    }

    /** Admin: start | pause | step | reset */
    async control(matchId, action) {

        if (!ACTIONS.includes(action)) {
            throw new ApiError({ statusCode: 400, message: "Unknown simulator action." });
        }
        // Let any ball in flight finish before reading the match.
        if (action !== "start") await simulationService.stop(matchId);
        const match = await this.#getMatch(matchId);

        switch (action) {
            case "start":
                if (match.status === "completed") {
                    throw new ApiError({ statusCode: 409, message: "Match is completed. Use reset." });
                }
                await matchRepository.setPaused(matchId, false);
                const delay = match.status === "upcoming" ? simulationConfig(matchId).startDelayMs : 0;
                if (match.status === "upcoming") await this.#begin(match);
                simulationService.start(matchId, delay);
                break;

            case "pause":
                await matchRepository.setPaused(matchId, true);
                break;

            case "step": {
                await matchRepository.setPaused(matchId, true);
                if (match.status === "upcoming") await this.#begin(match);
                const { inningsOver } = await simulationService.step(matchId);
                if (inningsOver) await this.finishInnings(matchId);
                break;
            }

            case "reset":
                await this.#begin(match, { $inc: { gameNo: 1 } });
                if (!match.paused) simulationService.start(matchId);
                break;

            default:
                throw new ApiError({ statusCode: 400, message: "Unknown simulator action." });
        }

        const updated = await matchRepository.findById(matchId);
        matchUpdated(updated);
        return updated;
    }

    async #getMatch(matchId) {
        const match = await matchRepository.findMatchWithTeams(matchId);
        if (!match) throw new ApiError({ statusCode: 404, message: "Match not found." });
        return match;
    }

    async #update(matchId, changes) {
        const match = await matchRepository.updateById(matchId, changes, { runValidators: true });
        matchUpdated(match);
        return match;
    };

    // Start or restart from ball one. match.lastSeq is never touched.
    #begin(match, operators = {}, fields = {}) {
        const { teamA, teamB } = match.toObject();
        const state = createInnings({ innings: 1, battingTeam: teamA, bowlingTeam: teamB });

        return this.#update(match._id, {
            $set: { status: "live", state, firstInnings: null, resumeAt: null, ...fields },
            ...operators,
        });
    }

    async #startDueMatches() {
        for (const match of await matchRepository.findUpcomingMatches()) {
            if (!match.scheduledAt || match.scheduledAt > new Date()) continue;
            await this.#begin(match);
            if (!match.paused) simulationService.start(match._id, simulationConfig(match._id).startDelayMs);
        }
    }
}

export default new MatchService();