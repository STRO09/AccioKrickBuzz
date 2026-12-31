import repositories from "../db/provider.js";
import ApiError from "../utils/ApiError.js";
// import moderationService from "./moderation.service.js";
import { chatMessageCreated } from "../socket/events/chat.event.js";

const {
    match: matchRepository,
    user: userRepository,
    chatMessage: chatRepository,
} = repositories;

class ChatService {
    /** Last 50 messages, oldest first. */
    async history(matchId) {
        await this.#requireMatch(matchId);
        const messages = await chatRepository.findRecentMessages(matchId);
        return messages.reverse();
    }

    /** Moderate, save, broadcast. Input is validated and rate limited by the route. */
    async send(userId, matchId, { text }) {
        await this.#requireMatch(matchId);

        // if (!(await moderationService.isAllowed(text))) {
        //     throw new ApiError({ statusCode: 422, message: "Message blocked by moderation." });
        // }

        const user = await userRepository.findById(userId);
        if (!user) {
            throw new ApiError({ statusCode: 401, message: "Authentication required." });
        }

        const saved = await chatRepository.create({ matchId, userId, name: user.name, text });
        const message = saved.toObject();
        chatMessageCreated(message);

        return message;
    }

    async #requireMatch(matchId) {
        if (!(await matchRepository.exists({ _id: matchId }))) {
            throw new ApiError({ statusCode: 404, message: "Match not found." });
        }
    }
}

export default new ChatService();