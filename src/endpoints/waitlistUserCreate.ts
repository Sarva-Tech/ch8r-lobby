import { OpenAPIRoute } from "chanfana";
import { z } from "zod";
import {type AppContext, WaitlistUser} from "../types";

export class AddWaitlistUser extends OpenAPIRoute {
	schema = {
		tags: ["Waitlist"],
		summary: "Add user to waitlist",
		request: {
			body: {
				content: {
					"application/json": {
						schema: WaitlistUser,
					},
				},
			},
		},
		responses: {
			200: {
				description: "Waitlist user added",
				content: {
					"application/json": {
						schema: z.object({
							success: z.literal(true),
							message: z.string(),
						}),
					},
				},
			},
			409: {
				description: "Email already exists",
				content: {
					"application/json": {
						schema: z.object({
							success: z.literal(false),
							message: z.string(),
						}),
					},
				},
			},
			500: {
				description: "Server error",
				content: {
					"application/json": {
						schema: z.object({
							success: z.literal(false),
							message: z.string(),
						}),
					},
				},
			},
		},
	};

	async handle(c: AppContext) {
		const data = await this.getValidatedData<typeof this.schema>();
		const { name, email } = data.body;

		try {
			await c.env.DB.prepare(
				`INSERT INTO Lobby (Name, Email) VALUES (?, ?)`
			).bind(name || null, email).run();

			await fetch(c.env.DISCORD_WAITLIST_WEBHOOK, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					content: `📥 New waitlist signup: **${email}** ${name ? `(${name})` : ""}`,
				}),
			});

			return c.json({
				success: true,
				message: "User added to waitlist",
			}, 200);
		} catch (err: any) {
			if (err.message?.includes("UNIQUE")) {
				return c.json(
					{
						success: false,
						message: "Email already exists in waitlist",
					},
					409
				);
			}

			console.error("Waitlist insert error:", err);
			return c.json(
				{
					success: false,
					message: "Failed to add to waitlist",
				},
				500
			);
		}
	}
}
