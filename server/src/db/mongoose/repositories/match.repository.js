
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
     * Retrieve matches, optionally filtered by scheduled date.
     *
     * Ordering:
     * 1. Live matches — most recently updated first.
     * 2. Upcoming matches — earliest scheduled first.
     * 3. Completed matches — most recently updated first.
     *
     * @param {Object} options
     * @param {Object} [options.scheduledAt] MongoDB date range.
     * @returns {Promise<Array>}
     */
    async findMatches({ scheduledAt } = {}) {
        const filter = {
            status: {
                $in: ["live", "upcoming", "completed"],
            },
        };

        if (scheduledAt) {
            filter.scheduledAt = scheduledAt;
        }

        const matches = await this.model
            .find(filter)
            .populate("teamA teamB");

        const priority = {
            live: 0,
            upcoming: 1,
            completed: 2,
        };

        return matches.sort((a, b) => {
            const order = priority[a.status] - priority[b.status];

            if (order !== 0) return order;

            if (a.status === "upcoming") {
                return new Date(a.scheduledAt) - new Date(b.scheduledAt);
            }

            return new Date(b.updatedAt) - new Date(a.updatedAt);
        });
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

    /**
 * Verify that the prediction window hasn't changed.
 *
 * Incrementing Mongoose's built-in version key creates a write
 * conflict with concurrent simulator transactions on the same
 * Match document.
 *
 * No additional application-level schema field is required.
 *
 * @param {Object} expected
 * @param {string} expected.matchId
 * @param {number} expected.gameNo
 * @param {number} expected.lastSeq
 * @param {number} expected.innings
 * @param {number} expected.legalBalls
 * @param {import("mongoose").ClientSession} session
 * @returns {Promise<boolean>}
 */
    async guardPredictionWindow({
        matchId,
        gameNo,
        lastSeq,
        innings,
        legalBalls,
    }, session) {
        const result = await this.model.updateOne(
            {
                _id: matchId,
                status: "live",
                gameNo,
                lastSeq,
                "state.innings": innings,
                "state.legalBalls": legalBalls,
            },
            {
                $inc: { __v: 1 },
            },
            {
                session,
                timestamps: false,
            },
        );

        return result.modifiedCount === 1;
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
