
import MongoRepository from "./mongoRepository.js";
import Ball from "../models/ball.model.js";

class BallRepository extends MongoRepository {
    constructor() {
        super(Ball);
    }

    /**
     * Find a delivery by its globally increasing match sequence.
     *
     * @param {string} matchId
     * @param {number} seq
     */
    async findBySequence(matchId, seq) {
        return this.model.findOne({ matchId, seq });
    }

    // /**
    //  * Finds the next sequence number to resume simulation after server restart  
    //  *
    //  * @param {string} matchId
    //  */
    // async findNextSequence(matchId) {
    //     const latest = await this.findLatestBall(matchId);
    //     return (latest?.seq ?? 0) + 1;
    // }

    /**
     * Retrieve the latest persisted delivery.
     *
     * @param {string} matchId
     */
    async findLatestBall(matchId) {
        return this.model
            .findOne({ matchId })
            .sort({ seq: -1 });
    }

    /**
     * Retrieve deliveries after a sequence number.
     * Used for reconnect and replay.
     *
     * @param {string} matchId
     * @param {number} seq
     * @param {number} limit
     */
    async findBallsAfterSequence(matchId, seq) {
        return this.model
            .find({ matchId, seq: { $gt: seq } })
            .sort({ seq: 1 });
    }

    /**
     * Retrieve all deliveries in an innings.
     *
     * @param {string} matchId
     * @param {number} gameNo
     * @param {number} innings
     */
    async findInningsBalls(matchId, gameNo, innings) {
        return this.model
            .find({ matchId, gameNo, innings })
            .sort({ seq: 1 });
    }

    /**
     * Retrieve deliveries belonging to an over.
     *
     * @param {string} matchId
     * @param {number} gameNo
     * @param {number} innings
     * @param {number} over
     */
    async findOverBalls(matchId, gameNo, innings, over) {
        return this.model
            .find({ matchId, gameNo, innings, over })
            .sort({ seq: 1 });
    }

    /**
     * Retrieve the latest deliveries for the live feed.
     *
     * @param {string} matchId
     * @param {number} limit
     */
    async findRecentBalls(matchId, limit = 12) {
        return this.model
            .find({ matchId })
            .sort({ seq: -1 })
            .limit(limit);
    }

    /**
     * Retrieve deliveries belonging to a particular demo game.
     *
     * @param {string} matchId
     * @param {number} gameNo
     */
    async findByGameNo(matchId, gameNo) {
        return this.model
            .find({ matchId, gameNo })
            .sort({ seq: 1 });
    }

    /**
     * Count legal deliveries.
     * Wides and no-balls do not count.
     *
     * @param {string} matchId
     * @param {number} gameNo
     * @param {number} innings
     */
    async countLegalBalls(matchId, gameNo, innings) {
        return this.model.countDocuments({
            matchId,
            gameNo,
            innings,
            extraType: null,
        });
    }

    /**
     * Delete all deliveries belonging to a match.
     *
     * @param {string} matchId
     */
    async deleteByMatchId(matchId) {
        return this.model.deleteMany({ matchId });
    }
}

export default new BallRepository();
