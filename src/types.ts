import type { Context } from "hono";
import { z } from "zod";

export type AppContext = Context<{ Bindings: Env }>;

export const WaitlistUser = z.object({
	name: z.string().optional(),
	email: z.string().email(),
});
