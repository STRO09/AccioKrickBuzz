import authStrategy from "../auth/provider.js";
import authTransport from "../auth/transport.js";
import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";

import userRepository from "../db/mongoose/repositories/user.repository.js";

/**
 * Authenticate an incoming HTTP request.
 *
 * The configured authentication transport extracts the access token,
 * while the configured authentication strategy verifies it.
 *
 * On successful authentication, the decoded token payload is attached
 * to `req.user`.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 */
export function authenticate(req, res, next) {

    const token = authTransport.extractAccessToken(req);

    if (!token) {
        return next(
            new ApiError({
                statusCode: 401,
                message: "Authentication required."
            })
        );
    }

    try {

        const payload = authStrategy.verifyAccessToken(token);

        req.user = payload;

        logger.debug("Request authenticated.", {
            method: req.method,
            path: req.originalUrl,
            userId: payload.sub
        });

        next();

    } catch (error) {

        logger.warn("Authentication failed.", {
            method: req.method,
            path: req.originalUrl,
            reason: error.message
        });

        return next(
            new ApiError({
                statusCode: 401,
                message: "Invalid or expired access token."
            })
        );
    }
}

/** Allow only the given roles. Use after `authenticate`. 
 * 
* @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
*/
export const authorize = (...roles) => async (req, res, next) => {
    try {
        if (!req.user?.sub) {
            return next(
                new ApiError({
                    statusCode: 401,
                    message: "Authentication required."
                })
            );
        }

        const user = await userRepository.findById(req.user.sub);

        if (!user) {
            return next(
                new ApiError({
                    statusCode: 401,
                    message: "User account not found."
                })
            );
        }

        // Use the current database role, not a JWT role claim.
        req.user.role = user.role;

        if (!roles.includes(user.role)) {
            return next(
                new ApiError({
                    statusCode: 403,
                    message: "Forbidden."
                })
            );
        }

        next();

    } catch (error) {
        next(error);
    }
};