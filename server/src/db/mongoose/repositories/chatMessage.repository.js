
import MongoRepository from "./mongoRepository.js";
import ChatMessage from "../models/chatMessage.model.js";

class ChatMessageRepository extends MongoRepository {
    constructor() {
        super(ChatMessage);
    }

    /**
     * Retrieve recent messages.
     * Returns newest first.
     *
     * @param {string} matchId
     * @param {number} limit
     */
    async findRecentMessages(matchId, limit = 50) {
        return this.model
            .find({ matchId })
            .sort({ createdAt: -1 })
            .limit(limit);
    }

    /**
     * Retrieve messages newer than a message ID.
     * Useful for reconnecting clients.
     *
     * @param {string} matchId
     * @param {string} afterId
     * @param {number} limit
     */
    async findMessagesAfter(matchId, afterId, limit = 50) {
        return this.model
            .find({
                matchId,
                _id: { $gt: afterId },
            })
            .sort({ _id: 1 })
            .limit(limit);
    }

    /**
     * Retrieve older messages using cursor pagination.
     *
     * @param {string} matchId
     * @param {string} beforeId
     * @param {number} limit
     */
    async findOlderMessages(matchId, beforeId, limit = 50) {
        return this.model
            .find({
                matchId,
                _id: { $lt: beforeId },
            })
            .sort({ _id: -1 })
            .limit(limit);
    }

    /**
     * Delete a particular message from a match.
     *
     * @param {string} matchId
     * @param {string} messageId
     */
    async deleteMessage(matchId, messageId) {
        return this.model.findOneAndDelete({
            _id: messageId,
            matchId,
        });
    }

    /**
     * Delete all messages belonging to a match.
     *
     * @param {string} matchId
     */
    async deleteMatchMessages(matchId) {
        return this.model.deleteMany({ matchId });
    }
}

export default new ChatMessageRepository();
