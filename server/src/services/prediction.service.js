import repositories from "../db/provider.js";
import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";
import simulationService from "./simulation.service.js";
import {
    getNextPredictableOver,
    isInningsOver,
} from "../engine/inningsState.js";

const {
    match: matchRepository,
    ball: ballRepository,
    prediction: predictionRepository,
} = repositories;

const BUCKETS = ["0-5", "6-10", "11+"];

const BUCKET_INDEX = Object.fromEntries(
    BUCKETS.map((bucket, index) => [bucket, index]),
);

class PredictionService {
    /**
     * Submit a prediction for the next available over.
     */
    async create(userId, matchId, payload = {}) {
        if (!userId) {
            throw new ApiError({
                statusCode: 401,
                message: "Authentication required.",
            });
        }

        const innings = Number(payload.innings);
        const over = Number(payload.over);
        const { bucket } = payload;

        if (!Number.isInteger(innings) || ![1, 2].includes(innings)) {
            throw new ApiError({
                statusCode: 400,
                message: "Invalid innings.",
            });
        }

        if (!Number.isInteger(over) || over < 1 || over > 20) {
            throw new ApiError({
                statusCode: 400,
                message: "Invalid over number.",
            });
        }

        if (!BUCKETS.includes(bucket)) {
            throw new ApiError({
                statusCode: 400,
                message: "Invalid prediction bucket.",
            });
        }

        const match = await matchRepository.findMatchWithTeams(matchId);

        if (!match) {
            throw new ApiError({
                statusCode: 404,
                message: "Match not found.",
            });
        }

        if (match.status !== "live") {
            throw new ApiError({
                statusCode: 409,
                message: "Predictions are only available during live matches.",
            });
        }

        const state = match.state;

        if (!state || isInningsOver(state)) {
            throw new ApiError({
                statusCode: 409,
                message: "This innings is not accepting predictions.",
            });
        }

        if (innings !== state.innings) {
            throw new ApiError({
                statusCode: 409,
                message: "The requested innings is no longer active.",
            });
        }

        const nextOpenOver = getNextPredictableOver(state);

        if (over !== nextOpenOver) {
            throw new ApiError({
                statusCode: 409,
                message: `Predictions are only open for Over ${nextOpenOver}.`,
            });
        }

        const gameNo = match.gameNo ?? 1;
        const lastSeq = match.lastSeq ?? 0;

        try {
            return await matchRepository.withTransaction(async (session) => {
                const locked = await matchRepository.guardPredictionWindow(
                    {
                        matchId,
                        gameNo,
                        lastSeq,
                        innings,
                        legalBalls: state.legalBalls,
                        deliveriesInOver: state.deliveriesInOver ?? 0,
                    },
                    session,
                );

                if (!locked) {
                    throw new ApiError({
                        statusCode: 409,
                        message: "The over has changed. Refresh and try again.",
                    });
                }

                return predictionRepository.create(
                    {
                        userId,
                        matchId,
                        gameNo,
                        innings,
                        over,
                        bucket,
                        points: null,
                    },
                    { session },
                );
            });
        } catch (error) {
            if (error.code === 11000) {
                throw new ApiError({
                    statusCode: 409,
                    message: "You have already predicted this over.",
                });
            }

            if (
                error.code === 112 ||
                error.hasErrorLabel?.("TransientTransactionError")
            ) {
                throw new ApiError({
                    statusCode: 409,
                    message: "The match state changed. Please try again.",
                });
            }

            throw error;
        }
    }

    /**
     * Retrieve the authenticated user's predictions for the current game.
     */
    async findMine(userId, matchId) {
        const match = await matchRepository.findMatchWithTeams(matchId);

        if (!match) {
            throw new ApiError({
                statusCode: 404,
                message: "Match not found.",
            });
        }

        return predictionRepository.findUserMatchPredictions(
            userId,
            matchId,
            match.gameNo ?? 1,
        );
    }

    /**
     * Retrieve leaderboard standings for the current match game.
     */
    async getLeaderboard(matchId) {
        const match = await matchRepository.findMatchWithTeams(matchId);

        if (!match) {
            throw new ApiError({
                statusCode: 404,
                message: "Match not found.",
            });
        }

        const entries = await predictionRepository.findLeaderboardEntries(
            matchId,
            match.gameNo ?? 1,
        );

        return entries.map((entry, index) => ({
            rank: index + 1,
            userId: entry.userId,
            name: entry.name,
            points: entry.totalPoints,
            predictionsCount: entry.predictionsCount,
        }));
    }

    /**
     * Score predictions for a completed over.
     *
     * The actual run total is reconstructed from persisted deliveries,
     * including wides and no-balls.
     */
    async scoreOver({ matchId, gameNo, innings, over }) {
        const predictions = await predictionRepository.findOverPredictions(
            matchId,
            gameNo,
            innings,
            over,
        );

        if (!predictions.length) return;

        const deliveries = await ballRepository.findOverBalls(
            matchId,
            gameNo,
            innings,
            over,
        );

        if (!deliveries.length) {
            throw new Error(
                `No deliveries found for ${matchId}, game ${gameNo}, innings ${innings}, over ${over}.`,
            );
        }

        const actualRuns = deliveries.reduce(
            (total, delivery) =>
                total +
                Number(delivery.runsBat ?? 0) +
                Number(delivery.extraRuns ?? 0),
            0,
        );

        const actualBucket =
            actualRuns <= 5 ? "0-5" :
                actualRuns <= 10 ? "6-10" :
                    "11+";

        const actualIndex = BUCKET_INDEX[actualBucket];

        const updates = predictions.map((prediction) => {
            const predictedIndex = BUCKET_INDEX[prediction.bucket];
            const difference = Math.abs(actualIndex - predictedIndex);

            return {
                predictionId: prediction._id,
                points:
                    difference === 0 ? 10 :
                        difference === 1 ? 3 :
                            0,
            };
        });

        return predictionRepository.updateOverPredictionPoints(updates);
    }

    /**
     * Determine whether a particular predicted over has finished.
     *
     * Used by startup recovery. An innings-ending partial over
     * counts as finished, but an over that never started does not.
     */
    async #isOverComplete({ matchId, gameNo, innings, over }) {
        const match = await matchRepository.findById(matchId);

        if (!match) return false;

        const currentGameNo = match.gameNo ?? 1;

        // A subsequent demo game means the previous game has finished.
        if (currentGameNo > gameNo) return true;
        if (currentGameNo < gameNo) return false;

        if (match.status === "completed") return true;

        const state = match.state;

        if (!state) return false;

        // The match has progressed into a later innings.
        if (state.innings > innings) return true;
        if (state.innings < innings) return false;

        // Six legal balls of this over have been completed.
        if ((state.legalBalls ?? 0) >= over * 6) return true;

        // The innings might have ended before completing six legal balls.
        return isInningsOver(state);
    }

    /**
     * Recover completed overs whose predictions were not scored.
     *
     * Safe to execute repeatedly because scoring only updates
     * predictions whose points are still null.
     */
    async recoverUnscored() {
        const groups = await predictionRepository.findUnscoredOvers();

        let recovered = 0;

        for (const { _id: group } of groups) {
            try {
                // An over that never received a delivery cannot be scored.
                const deliveries = await ballRepository.findOverBalls(
                    group.matchId,
                    group.gameNo,
                    group.innings,
                    group.over,
                );

                if (!deliveries.length) continue;

                const complete = await this.#isOverComplete(group);

                if (!complete) continue;

                await this.scoreOver(group);
                recovered += 1;
            } catch (error) {
                logger.error("Prediction scoring recovery failed", {
                    ...group,
                    error: error.message,
                });
            }
        }

        if (recovered) {
            logger.info("Recovered unscored prediction overs.", {
                recovered,
            });
        }

        return recovered;
    }
}

const predictionService = new PredictionService();

/**
 * Score predictions after a completed over or innings-ending delivery.
 *
 * Registered when the prediction service is loaded.
 */
simulationService.onDelivery = async (ball, context) => {
    if (!context?.overEnded) return;

    await predictionService.scoreOver({
        matchId: ball.matchId,
        gameNo: context.gameNo,
        innings: context.innings,
        over: context.over,
    });
};

export default predictionService;