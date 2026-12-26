import "dotenv/config";
import mongoose from "mongoose";
import User from "./models/user.model.js";
import { hash } from "../../utils/hashing.js";

/**
 * Seed a single admin user from environment variables.
 *
 * Required env:
 * - MONGO_URI
 * - ADMIN_PASSWORD
 *
 * Optional env:
 * - ADMIN_NAME (defaults to "Admin")
 * - ADMIN_EMAIL (defaults to "admin@acciokrickbuzz.com")
 */
async function seedAdmin() {
  const mongoUri = process.env.MONGO_URI;
  const password = process.env.ADMIN_PASSWORD;
  const name = (process.env.ADMIN_NAME || "Admin").trim();
  const email = (process.env.ADMIN_EMAIL || "admin@acciokrickbuzz.com")
    .trim()
    .toLowerCase();

  if (!mongoUri) {
    throw new Error("MONGO_URI is missing.");
  }

  if (!password || password.length < 8) {
    throw new Error(
      "ADMIN_PASSWORD must be set and at least 8 characters long."
    );
  }

  await mongoose.connect(mongoUri);

  const existing = await User.findOne({ email });

  if (existing) {
    console.log(`Admin seed skipped: user already exists (${email}, role=${existing.role}).`);
    return;
  }

  const passwordHash = await hash(password);

  await User.create({
    name,
    email,
    passwordHash,
    role: "admin",
  });

  console.log(`Seeded admin user: ${email}`);
}

seedAdmin()
  .catch((error) => {
    console.error("Admin seeding failed:", error.message || error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
