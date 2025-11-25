import { Router } from "@oak/oak";
import { FeedbackManager } from "../services/FeedbackManager.ts";
import { FeedbackData } from "@vector-shared/types";

const router = new Router();
const feedbackManager = new FeedbackManager();

router.post("/submit", async (ctx) => {
	try {
		const body = await ctx.request.body.json();

		if (!body || typeof body !== 'object') {
			ctx.response.status = 400;
			ctx.response.body = {
				success: false,
				error: 'Invalid request body'
			};
			return;
		}

		const { entryId, feedback } = body as {
			entryId: string;
			feedback: FeedbackData;
		};

		if (!entryId || !feedback) {
			ctx.response.status = 400;
			ctx.response.body = {
				success: false,
				error: 'Entry ID and feedback are required'
			};
			return;
		}

		if (feedback.overallAccuracy < 1 || feedback.overallAccuracy > 5) {
			ctx.response.status = 400;
			ctx.response.body = {
				success: false,
				error: 'Overall accuracy must be between 1 and 5'
			};
			return;
		}

		for (const subFeedback of feedback.subcultures) {
			if (subFeedback.accuracyRating < 1 || subFeedback.accuracyRating > 5) {
				ctx.response.status = 400;
				ctx.response.body = {
					success: false,
					error: 'All subculture accuracy ratings must be between 1 and 5'
				};
				return;
			}
		}

		feedback.entryId = entryId;
		feedback.timestamp = new Date().toISOString();

		try {
			const success = await feedbackManager.submitFeedback(entryId, feedback);

			if (success) {
				ctx.response.body = {
					success: true,
					message: 'Feedback submitted successfully',
					data: {
						entryId,
						timestamp: feedback.timestamp
					}
				};
			} else {
				ctx.response.status = 500;
				ctx.response.body = {
					success: false,
					error: 'Failed to submit feedback'
				};
			}
		} catch (error) {
			if ((error as Error & { info: { type: string } })?.info?.type === 'private_entry') {
				ctx.response.status = 403;
				ctx.response.body = {
					success: false,
					error: 'Cannot submit feedback for privately submitted entries'
				};
			} else {
				throw error;
			}
		}
	} catch (error) {
		console.error('Error processing feedback submission:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Internal server error'
		};
	}
});

router.get("/stats", async (ctx) => {
	try {
		const stats = await feedbackManager.getFeedbackStats();

		ctx.response.body = {
			success: true,
			data: stats
		};

	} catch (error) {
		console.error('Error getting feedback stats:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Internal server error'
		};
	}
});

router.get("/subculture/:subcultureId", async (ctx) => {
	try {
		const { subcultureId } = ctx.params;

		if (!subcultureId) {
			ctx.response.status = 400;
			ctx.response.body = {
				success: false,
				error: 'Subculture ID is required'
			};
			return;
		}

		const feedback = await feedbackManager.getFeedbackForSubculture(subcultureId);

		ctx.response.body = {
			success: true,
			data: {
				subcultureId,
				feedback,
				count: feedback.length
			}
		};

	} catch (error) {
		console.error('Error getting subculture feedback:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Internal server error'
		};
	}
});

export default router;
