import { Application, Router } from "@oak/oak";
import { oakCors } from "https://deno.land/x/cors@v1.2.2/mod.ts";
import { load } from "https://deno.land/std@0.208.0/dotenv/mod.ts";

import questionnaireRouter from "./routes/questionnaire.ts";
import subculturesRouter from "./routes/subcultures.ts";
import traitsRouter from "./routes/traits.ts";
import feedbackRouter from "./routes/feedback.ts";
import adminRouter from "./routes/admin.ts";
import { batchJobManager } from "./services/BatchJobManager.ts";

await load({ export: true });

const app = new Application();
const router = new Router();

app.use(oakCors({
	origin: /^.+(localhost|127\.0\.0\.1):(3000|5173|8000)$/,
	optionsSuccessStatus: 200
}));

app.use(async (ctx, next) => {
	const start = Date.now();
	await next();
	const ms = Date.now() - start;
	console.log(`${ctx.request.method} ${ctx.request.url.pathname} - ${ctx.response.status} - ${ms}ms`);
});

app.use(async (ctx, next) => {
	try {
		await next();
	} catch (error) {
		console.error('Unhandled error:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Internal server error'
		};
	}
});
router.get("/health", (ctx) => {
	ctx.response.body = {
		status: 'OK',
		timestamp: new Date().toISOString(),
		version: '1.0.0'
	};
});
router.get("/api", (ctx) => {
	ctx.response.body = {
		success: true,
		message: "ASAT API is working",
		endpoints: {
			health: "/health",
			api: "/api",
			questionnaire: "/api/questionnaire",
			subcultures: "/api/subcultures",
			traits: "/api/traits",
			feedback: "/api/feedback",
			admin: "/api/admin"
		}
	};
});

router.use("/api/questionnaire", questionnaireRouter.routes());
router.use("/api/questionnaire", questionnaireRouter.allowedMethods());
router.use("/api/subcultures", subculturesRouter.routes());
router.use("/api/subcultures", subculturesRouter.allowedMethods());
router.use("/api/traits", traitsRouter.routes());
router.use("/api/traits", traitsRouter.allowedMethods());
router.use("/api/feedback", feedbackRouter.routes());
router.use("/api/feedback", feedbackRouter.allowedMethods());
router.use("/api/admin", adminRouter.routes());
router.use("/api/admin", adminRouter.allowedMethods());

app.use(router.routes());
app.use(router.allowedMethods());

app.use((ctx) => {
	ctx.response.status = 404;
	ctx.response.body = {
		success: false,
		error: 'Endpoint not found'
	};
});

const PORT = parseInt(Deno.env.get("PORT") || "5000");

console.log(`🚀 ASAT API Server starting on port ${PORT}`);
console.log(`📊 Health check: http://localhost:${PORT}/health`);
console.log(`🔍 API endpoints: http://localhost:${PORT}/api/`);
batchJobManager.startBatchJob(60);

await app.listen({ port: PORT });
