
import MongoRepository from "./mongoRepository.js";
import Prediction from "../models/prediction.model.js";

class PredictionRepository extends MongoRepository {
    constructor() {
        super(Prediction);
    }

    /**
     * Find a user's prediction for an over.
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
     * Retrieve all predictions for a match.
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
     *
     * @param {string} predictionId
     * @param {number} points
     */
    async updatePredictionPoints(predictionId, points) {
        return this.model.findByIdAndUpdate(
            predictionId,
            { $set: { points } },
            { new: true }
        );
    }

    /**
     * Award points to multiple predictions after an over.
     *
     * @param {Array<{predictionId: string, points: number}>} updates
     */
    async updateOverPredictionPoints(updates) {
        if (!updates.length) return { modifiedCount: 0 };

        return this.model.bulkWrite(
            updates.map(({ predictionId, points }) => ({
                updateOne: {
                    filter: { _id: predictionId },
                    update: { $set: { points } },
                },
            }))
        );
    }

    /**
     * Aggregate user scores for the leaderboard.
     *
     * @param {number} limit
     */
    async findLeaderboardEntries(limit = 20) {
        return this.model.aggregate([
            {
                $match: {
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
                $sort: { totalPoints: -1 },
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
}

export default new PredictionRepository();
