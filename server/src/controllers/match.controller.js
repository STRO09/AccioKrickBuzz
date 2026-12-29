import matchService from "../services/match.service.js";
import { success } from "../utils/response.js";
import asyncHandler from "../utils/asyncHandler.js";

class MatchController {
    list = asyncHandler(async (req, res) => {
        const matches = await matchService.list({ date: req.query.date });

        return success(res, {
            message: "Matches fetched successfully.",
            data: { matches },
        });
    });

    /**
     * GET /matches/:id
     */
    getById = asyncHandler(async (req, res) => {
        const match = await matchService.getById(req.params.id);

        return success(res, {
            message: "Match fetched successfully.",
            data: { match },
        });
    });

    balls = asyncHandler(async (req, res) => {
        const since = Math.max(0, Number(req.query.since) || 0);
        const balls = await matchService.ballsSince(req.params.id, since);

        return success(res, {
            message: "Balls fetched successfully.",
            data: { balls },
        });
    });

    simulate = asyncHandler(async (req, res) => {
        const { status, paused } = await matchService.control(req.params.id, req.body?.action);

        return success(res, {
            message: "Simulator updated.",
            data: { status, paused },
        });
    });
}

export default new MatchController();