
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
     * Update the complete innings snapshot.
     *
     * @param {string} matchId
     * @param {Object} state
     */
    async updateMatchState(matchId, state) {
        return this.model.findByIdAndUpdate(
            matchId,
            { $set: { state } },
            { new: true, runValidators: true }
        );
    }

    /**
     * Change match status.
     *
     * @param {string} matchId
     * @param {"upcoming"|"live"|"completed"} status
     */
    async updateStatus(matchId, status) {
        return this.model.findByIdAndUpdate(
            matchId,
            { $set: { status } },
            { new: true, runValidators: true }
        );
    }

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
     * Increment the demo game number.
     *
     * @param {string} matchId
     */
    async incrementGameNo(matchId) {
        return this.model.findByIdAndUpdate(
            matchId,
            { $inc: { gameNo: 1 } },
            { new: true }
        );
    }

    /**
     * Save first innings summary when the chase begins.
     *
     * @param {string} matchId
     * @param {Object} summary
     */
    async updateFirstInnings(matchId, summary) {
        return this.model.findByIdAndUpdate(
            matchId,
            { $set: { firstInnings: summary } },
            { new: true }
        );
    }
}

export default new MatchRepository();
