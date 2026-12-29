import predictionService from "../services/prediction.service.js";
import ApiError from "../utils/ApiError.js";
import { success } from "../utils/response.js";
import asyncHandler from "../utils/asyncHandler.js";

/**
 * Retrieve the authenticated user's ID from the JWT subject.
 */
function getUserId(req) {
    const userId = req.user?.sub;

    if (!userId) {
        throw new ApiError({
            statusCode: 401,
            message: "Authentication required.",
        });
    }

    return userId;
}

class PredictionController {
    /**
     * POST /matches/:id/predictions
     */
    create = asyncHandler(async (req, res) => {
        const prediction = await predictionService.create(
            getUserId(req),
            req.params.id,
            req.body,
        );

        return success(res, {
            message: "Prediction submitted successfully.",
            data: { prediction },
        });
    });

    /**
     * GET /matches/:id/predictions
     *
     * Additional endpoint for restoring a user's selections.
     */
    mine = asyncHandler(async (req, res) => {
        const predictions = await predictionService.findMine(
            getUserId(req),
            req.params.id,
        );

        return success(res, {
            message: "Predictions fetched successfully.",
            data: { predictions },
        });
    });

    /**
     * GET /matches/:id/leaderboard
     */
    leaderboard = asyncHandler(async (req, res) => {
        const leaderboard = await predictionService.getLeaderboard(
            req.params.id,
        );

        return success(res, {
            message: "Leaderboard fetched successfully.",
            data: { leaderboard },
        });
    });
}

export default new PredictionController();