import { Router } from "@oak/oak";
import { INITIAL_SUBCULTURES } from "../config/subcultures.ts";

const router = new Router();

router.get("/", (ctx) => {
	ctx.response.body = {
		success: true,
		subcultures: INITIAL_SUBCULTURES.map(sub => ({
			id: sub.id,
			name: sub.name,
			description: sub.description,
			confidence: sub.confidence,
			sampleSize: sub.sampleSize
		}))
	};
});

export default router;
