import { fromHono } from "chanfana";
import { Hono } from "hono";
import { cors } from 'hono/cors'
import { AddWaitlistUser } from "./endpoints/waitlistUserCreate";

const app = new Hono<{ Bindings: Env }>();

const openapi = fromHono(app, {
	docs_url: "/",
});

app.use('*', cors({
	origin: (origin) => {
		if (!origin) return '';

		if (origin.includes('localhost')) return origin
		if (origin === 'https://ch8r.com') return origin
		return ''
	},
	allowMethods: ['POST', 'OPTIONS'],
	allowHeaders: ['Content-Type'],
}))

app.options('*', (c) => c.text('', 204 as any))


openapi.post("/api/waitlist", AddWaitlistUser);

export default app;
