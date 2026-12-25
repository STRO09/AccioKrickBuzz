
/**
 * Repository provider.
 *
 * Selects the appropriate repository implementations based on
 * the configured database driver.
 *
 * Services import repositories from this module rather than
 * importing database-specific implementations directly.
 *
 * This allows the persistence layer to be swapped without
 * affecting business logic.
 */

import env from "../config/env.js";

import userRepository from "./mongoose/repositories/user.repository.js";
import teamRepository from "./mongoose/repositories/team.repository.js";
import matchRepository from "./mongoose/repositories/match.repository.js";
import ballRepository from "./mongoose/repositories/ball.repository.js";
import predictionRepository from "./mongoose/repositories/prediction.repository.js";
import chatMessageRepository from "./mongoose/repositories/chatMessage.repository.js";

/**
 * Repository registry.
 */
const repositories = {};

switch (env.DB_DRIVER) {
  case undefined:
  case null:
  case "":
    break;

  case "mongo":
    repositories.user = userRepository;
    repositories.team = teamRepository;
    repositories.match = matchRepository;
    repositories.ball = ballRepository;
    repositories.prediction = predictionRepository;
    repositories.chatMessage = chatMessageRepository;
    break;

  default:
    throw new Error(`Unsupported database driver: ${env.DB_DRIVER}`);
}

export default repositories;
