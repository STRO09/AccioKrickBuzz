
import MongoRepository from "./mongoRepository.js";
import Match from "../models/match.model.js";

class MatchRepository extends MongoRepository {
    constructor() {
        super(Match);
    }

    /**
     * Find a match along with both teams.
     *
     * @param {string} matchId
     */
    async findMatchWithTeams(matchId) {
        return this.model
            .findById(matchId)
            .populate("teamA teamB tossWinner");
    }

    /**
     * Retrieve currently live matches.
     */
    async findLiveMatches() {
        return this.model
            .find({ status: "live" })
            .populate("teamA teamB")
            .sort({ updatedAt: -1 });
    }

    /**
     * Retrieve upcoming matches.
     */
    async findUpcomingMatches() {
        return this.model
            .find({ status: "upcoming" })
            .populate("teamA teamB")
            .sort({ scheduledAt: 1 });
    }

    /**
     * Retrieve completed matches.
     */
    async findCompletedMatches() {
        return this.model
            .find({ status: "completed" })
            .populate("teamA teamB")
            .sort({ updatedAt: -1 });
    }

    /**
     * Atomically save the innings state produced by one delivery.
     *
     * The write happens only if the match still has the `lastSeq` and `gameNo`
     * it had when loaded, which prevents duplicate or stale deliveries.
     *
     * @param {string} matchId
     * @param {Object} expected - Values read before simulating the delivery.
     * @param {number} expected.lastSeq - Last committed sequence number.
     * @param {number} expected.gameNo - Current game number.
     * @param {Object} state - Innings state after the delivery.
     * @param {import("mongoose").ClientSession} session - Transaction session.
     * @returns {Promise<Object|null>} Updated match, or null if it changed meanwhile.
     */
    async commitDelivery(matchId, { lastSeq, gameNo }, state, session) {
        return this.model.findOneAndUpdate(
            { _id: matchId, lastSeq, gameNo },
            { $set: { state, lastSeq: lastSeq + 1 } },
            { returnDocument: "after", runValidators: true, session }
        );
    }

    // /**
    //  * Change match status.
    //  *
    //  * @param {string} matchId
    //  * @param {"upcoming"|"live"|"completed"} status
    //  */
    // async updateStatus(matchId, status) {
    //     return this.model.findByIdAndUpdate(
    //         matchId,
    //         { $set: { status } },
    //         { new: true, runValidators: true }
    //     );
    // }

    /**
     * Pause or resume the simulator.
     *
     * @param {string} matchId
     * @param {boolean} paused
     */
    async setPaused(matchId, paused) {
        return this.model.findByIdAndUpdate(
            matchId,
            { $set: { paused } },
            { new: true }
        );
    }

    // /**
    //  * Increment the demo game number.
    //  *
    //  * @param {string} matchId
    //  */
    // async incrementGameNo(matchId) {
    //     return this.model.findByIdAndUpdate(
    //         matchId,
    //         { $inc: { gameNo: 1 } },
    //         { new: true }
    //     );
    // }

    // /**
    //  * Save first innings summary when the chase begins.
    //  *
    //  * @param {string} matchId
    //  * @param {Object} summary
    //  */
    // async updateFirstInnings(matchId, summary) {
    //     return this.model.findByIdAndUpdate(
    //         matchId,
    //         { $set: { firstInnings: summary } },
    //         { new: true }
    //     );
    // }
}

export default new MatchRepository();
