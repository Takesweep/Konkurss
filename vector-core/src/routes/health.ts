import { Router } from "@oak/oak";
const router = new Router();

router.get("/", ctx => {
	ctx.response.body = {
		success: true,
		message: "Questionnaire API is working",
		endpoints: {
			submit: "POST /submit",
			score: "POST /score"
		}
	};
});

export default router;
