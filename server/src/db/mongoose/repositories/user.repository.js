
import MongoRepository from "./mongoRepository.js";
import User from "../models/user.model.js";

class UserRepository extends MongoRepository {
  constructor() {
    super(User);
  }

  /**
   * Normalize email before querying.
   * Keeps lookups consistent with the schema.
   *
   * @param {string} email
   * @returns {string}
   */
  normalizeEmail(email) {
    return email.trim().toLowerCase();
  }

  /**
   * Find a user by email.
   * passwordHash remains excluded by default.
   *
   * @param {string} email
   * @returns {Promise<import("mongoose").Document|null>}
   */
  async findByEmail(email) {
    return this.model.findOne({
      email: this.normalizeEmail(email),
    });
  }

  /**
   * Find a user by email including passwordHash.
   * Used during authentication.
   *
   * @param {string} email
   * @returns {Promise<import("mongoose").Document|null>}
   */
  async findByEmailWithPassword(email) {
    return this.model
      .findOne({
        email: this.normalizeEmail(email),
      })
      .select("+passwordHash");
  }

  /**
   * Check whether an email is already registered.
   *
   * @param {string} email
   * @returns {Promise<boolean>}
   */
  async existsByEmail(email) {
    return this.exists({
      email: this.normalizeEmail(email),
    });
  }
}

export default new UserRepository();
