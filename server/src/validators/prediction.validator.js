import { z } from "zod";

export const predictionSchema = z.object({
    innings: z.coerce.number().int().min(1).max(2),
    over: z.coerce.number().int().min(1).max(20),
    bucket: z.enum(["0-5", "6-10", "11+"]),
});