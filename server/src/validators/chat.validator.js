import { z } from "zod";

/**
 * Validation schema for a fan chat message.
 */
export const sendMessageSchema = z.object({
    text: z
        .string()
        .trim()
        .min(1, "Message is required.")
        .max(280, "Message must be at most 280 characters."),
});