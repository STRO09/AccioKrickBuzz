
import MongoRepository from "./mongoRepository.js";
import Team from "../models/team.model.js";

class TeamRepository extends MongoRepository {
    constructor() {
        super(Team);
    }

    /**
     * Find a team using its short name (IND, AUS, etc.).
     *
     * @param {string} shortName
     */
    async findByShortName(shortName) {
        return this.model.findOne({
            shortName: shortName.trim().toUpperCase(),
        });
    }

    /**
     * Find a team with its embedded players.
     * Players are embedded, so no populate is required.
     *
     * @param {string} id
     */
    async findByIdWithPlayers(id) {
        return this.model.findById(id);
    }

    /**
     * Retrieve all teams with their embedded squads.
     */
    async findAllWithPlayers() {
        return this.model.find().sort({ name: 1 });
    }

    /**
     * Check whether a short name is already registered.
     *
     * @param {string} shortName
     */
    async existsByShortName(shortName) {
        return this.exists({
            shortName: shortName.trim().toUpperCase(),
        });
    }

    /**
     * Replace a team's squad.
     *
     * @param {string} teamId
     * @param {Array} players
     */
    async updateSquad(teamId, players) {
        return this.model.findByIdAndUpdate(
            teamId,
            { $set: { players } },
            { new: true, runValidators: true }
        );
    }
}

export default new TeamRepository();
