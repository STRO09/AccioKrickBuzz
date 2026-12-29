import MongoRepository from "./mongoRepository.js";
import Prediction from "../models/prediction.model.js";

class PredictionRepository extends MongoRepository {
    constructor() {
        super(Prediction);
    }

    /**
     * Create a prediction.
     *
     * @param {Object} data Prediction data
     * @param {import("mongoose").ClientSession} [session]
     */
    async createPrediction(data, session) {
        const [prediction] = await this.model.create(
            [data],
            { session },
        );

        return prediction;
    }

    /**
     * Find a user's prediction for a specific over.
     */
    async findUserPrediction(userId, matchId, gameNo, innings, over) {
        return this.model.findOne({
            userId,
            matchId,
            gameNo,
            innings,
            over,
        });
    }

    /**
     * Retrieve a user's predictions for the current match game.
     */
    async findUserMatchPredictions(userId, matchId, gameNo) {
        return this.model
            .find({ userId, matchId, gameNo })
            .sort({ innings: 1, over: 1 });
    }

    /**
     * Retrieve all predictions for a particular over.
     */
    async findOverPredictions(matchId, gameNo, innings, over) {
        return this.model.find({
            matchId,
            gameNo,
            innings,
            over,
        });
    }

    /**
     * Retrieve all predictions for a match game.
     */
    async findMatchPredictions(matchId, gameNo) {
        return this.model.find({ matchId, gameNo });
    }

    /**
     * Check whether a user has already predicted an over.
     */
    async hasUserPredicted(userId, matchId, gameNo, innings, over) {
        return this.exists({
            userId,
            matchId,
            gameNo,
            innings,
            over,
        });
    }

    /**
     * Award points to an individual prediction.
     */
    async updatePredictionPoints(predictionId, points) {
        return this.model.findOneAndUpdate(
            { _id: predictionId, points: null },
            { $set: { points } },
            { new: true },
        );
    }

    /**
     * Award points to multiple predictions after an over.
     * Only unscored predictions are updated, making scoring idempotent.
     *
     * @param {Array<{predictionId: string, points: number}>} updates
     */
    async updateOverPredictionPoints(updates) {
        if (!updates.length) return { modifiedCount: 0 };

        return this.model.bulkWrite(
            updates.map(({ predictionId, points }) => ({
                updateOne: {
                    filter: {
                        _id: predictionId,
                        points: null,
                    },
                    update: {
                        $set: { points },
                    },
                },
            })),
        );
    }

    /**
     * Aggregate leaderboard entries for one match game.
     *
     * @param {string} matchId
     * @param {number} gameNo
     * @param {number} limit
     */
    async findLeaderboardEntries(matchId, gameNo, limit = 20) {
        return this.model.aggregate([
            {
                $match: {
                    matchId,
                    gameNo,
                    points: { $ne: null },
                },
            },
            {
                $group: {
                    _id: "$userId",
                    totalPoints: { $sum: "$points" },
                    predictionsCount: { $sum: 1 },
                },
            },
            {
                $sort: {
                    totalPoints: -1,
                    predictionsCount: -1,
                    _id: 1,
                },
            },
            {
                $limit: limit,
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user",
                },
            },
            {
                $unwind: "$user",
            },
            {
                $project: {
                    _id: 0,
                    userId: "$_id",
                    name: "$user.name",
                    totalPoints: 1,
                    predictionsCount: 1,
                },
            },
        ]);
    }


    /**
 * Find prediction groups that still need scoring.
 *
 * Used during startup recovery to find completed overs whose
 * scoring callback may have been interrupted.
 */
    async findUnscoredOvers() {
        return this.model.aggregate([
            {
                $match: {
                    points: null,
                },
            },
            {
                $group: {
                    _id: {
                        matchId: "$matchId",
                        gameNo: "$gameNo",
                        innings: "$innings",
                        over: "$over",
                    },
                },
            },
        ]);
    }

    /**
     * Delete all predictions belonging to a match.
     *
     * @param {string} matchId
     */
    async deleteByMatchId(matchId) {
        return this.model.deleteMany({ matchId });
    }
}

export default new PredictionRepository();