import chatService from "../services/chat.service.js";
import { success } from "../utils/response.js";
import asyncHandler from "../utils/asyncHandler.js";

class ChatController {
    history = asyncHandler(async (req, res) => {
        const messages = await chatService.history(req.params.id);

        return success(res, {
            message: "Chat fetched successfully.",
            data: { messages },
        });
    });

    create = asyncHandler(async (req, res) => {
        const message = await chatService.send(req.user.sub, req.params.id, req.body);

        return success(res, {
            message: "Message sent.",
            data: { message },
        });
    });
}

export default new ChatController();