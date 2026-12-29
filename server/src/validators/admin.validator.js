import { z } from "zod";

const objectIdString = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid resource ID.");

const optionalNullableObjectId = z
  .union([objectIdString, z.literal(""), z.null()])
  .optional()
  .transform((val) => (val === "" ? null : val));

const optionalTrimmedString = z
  .string()
  .trim()
  .optional()
  .transform((val) => (val === "" ? undefined : val));

export const playerStatsSchema = z
  .object({
    average: z.coerce.number().min(0).optional(),
    strikeRate: z.coerce.number().min(0).optional(),
    economy: z.coerce.number().min(0).optional(),
    wickets: z.coerce.number().int().min(0).optional(),
  })
  .optional();

export const createPlayerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Player name must be at least 2 characters.")
    .max(80, "Player name must be at most 80 characters."),
  role: z.enum(["batter", "bowler", "all_rounder", "wicket_keeper"]),
  battingStyle: optionalTrimmedString,
  bowlingStyle: optionalTrimmedString,
  image: optionalTrimmedString,
  stats: playerStatsSchema,
});

export const updatePlayerSchema = createPlayerSchema
  .partial()
  .extend({
    targetTeamId: objectIdString.optional(),
  });

export const createTeamSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Team name must be at least 2 characters.")
    .max(80, "Team name must be at most 80 characters."),
  shortName: z
    .string()
    .trim()
    .min(2, "Short name must be at least 2 characters.")
    .max(10, "Short name must be at most 10 characters.")
    .transform((val) => val.toUpperCase()),
  country: optionalTrimmedString,
  coach: optionalTrimmedString,
  logo: optionalTrimmedString,
  players: z.array(createPlayerSchema).optional(),
});

export const updateTeamSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  shortName: z
    .string()
    .trim()
    .min(2)
    .max(10)
    .transform((val) => val.toUpperCase())
    .optional(),
  country: optionalTrimmedString,
  coach: optionalTrimmedString,
  logo: optionalTrimmedString,
  captain: optionalNullableObjectId,
  viceCaptain: optionalNullableObjectId,
});

export const createMatchSchema = z.object({
  _id: z
    .string()
    .trim()
    .min(2, "Match ID must be at least 2 characters.")
    .max(80)
    .regex(/^[a-zA-Z0-9_-]+$/, "Match ID may contain letters, numbers, hyphens, and underscores.")
    .optional(),
  teamA: objectIdString,
  teamB: objectIdString,
  status: z.enum(["upcoming", "live", "completed"]).default("upcoming"),
  venue: optionalTrimmedString,
  scheduledAt: z
    .union([z.string().trim(), z.date(), z.null()])
    .optional()
    .transform((val) => {
      if (val === "" || val == null) return undefined;
      return val;
    }),
  tossWinner: optionalNullableObjectId,
  tossDecision: z
    .union([z.enum(["bat", "bowl"]), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" ? null : val)),
});

export const updateMatchSchema = z.object({
  teamA: objectIdString.optional(),
  teamB: objectIdString.optional(),
  status: z.enum(["upcoming", "live", "completed"]).optional(),
  paused: z.boolean().optional(),
  venue: z.string().trim().optional(),
  scheduledAt: z
    .union([z.string().trim(), z.date(), z.null()])
    .optional()
    .transform((val) => (val === "" ? null : val)),
  tossWinner: optionalNullableObjectId,
  tossDecision: z
    .union([z.enum(["bat", "bowl"]), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" ? null : val)),
  result: z.string().trim().nullable().optional(),
});
