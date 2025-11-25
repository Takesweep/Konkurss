import { Router } from "@oak/oak";
import { mainCalculator } from "../services/ScoreCalculator.ts";
import { JournalManager } from "../services/JournalManager.ts";
import { QuestionnaireResponse, QUESTIONNAIRE_QUESTIONS } from "../types/questionnaire.ts";
import { QuestionnaireProcessor } from "../utils/QuestionnaireProcessor.ts";

const router = new Router();
const journalManager = new JournalManager();

router.post("/score", async (ctx) => {
	try {
		const body = await ctx.request.body.json();
		const { traits } = body;

		if (!traits || typeof traits !== 'object') {
			ctx.response.status = 400;
			ctx.response.body = {
				success: false,
				error: 'Invalid traits data'
			};
			return;
		}

		const scores = await mainCalculator.calculateScores(traits);
		const topMatches = mainCalculator.getTopMatches(scores, 3);

		ctx.response.body = {
			success: true,
			message: 'Traits scored successfully',
			data: {
				scores,
				topMatches
			}
		};

	} catch (error) {
		console.error('Error scoring traits:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Internal server error'
		};
	}
});

router.get("/questions", (ctx) => {
	ctx.response.body = {
		success: true,
		data: {
			questions: QUESTIONNAIRE_QUESTIONS
		}
	};
});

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

		const { responses, contributionLevel, hiddenTraits, selectedSubcultures } = body as {
			responses: QuestionnaireResponse;
			contributionLevel: 'full' | 'private';
			hiddenTraits?: string[];
			selectedSubcultures?: string[];
		};

		if (!responses) {
			ctx.response.status = 400;
			ctx.response.body = {
				success: false,
				error: 'Questionnaire responses are required'
			};
			return;
		}

		const validation = QuestionnaireProcessor.validateResponses(responses);
		if (!validation.isValid) {
			ctx.response.status = 400;
			ctx.response.body = {
				success: false,
				error: 'Validation failed',
				details: validation.errors
			};
			return;
		}
		const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

		const scores = await mainCalculator.calculateScores(userTraits);
		const topMatches = mainCalculator.getTopMatches(scores, 3);

		const traitAnalysis: Record<string, {
			matches: Array<{ trait: string; weight: number; userValue: number }>;
			conflicts: Array<{ trait: string; weight: number; userValue: number }>;
		}> = {};
		for (const score of scores) {
			const subculture = mainCalculator.getSubculture(score.subcultureId);
			if (subculture) {
				traitAnalysis[score.subcultureId] = mainCalculator.generateTraitAnalysis(userTraits, subculture);
			}
		}
		let entryId = null;
		if (contributionLevel === 'full') {
			if (hiddenTraits && hiddenTraits.length > 0) {
				ctx.response.status = 400;
				ctx.response.body = {
					success: false,
					error: 'Cannot contribute to public dataset when traits are hidden. Hiding traits prevents your data from improving the system for everyone.',
					hiddenTraitsCount: hiddenTraits.length
				};
				return;
			}

			try {
				entryId = await journalManager.createEntry(
					userTraits,
					contributionLevel,
					hiddenTraits || [],
					selectedSubcultures || [],
					{
						scores,
						responses,
						timestamp: new Date().toISOString()
					}
				);
			} catch (journalError) {
				console.error('Error saving to journal:', journalError);
			}
		}

		const responseData = {
			results: {
				scores,
				topMatches,
				traitAnalysis
			},
			entryId,
			userTraits,
			contributionLevel
		};

		ctx.response.body = {
			success: true,
			message: 'Enhanced questionnaire submitted successfully',
			data: responseData
		};

	} catch (error) {
		console.error('Error submitting enhanced questionnaire:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Internal server error'
		};
	}
});

export default router;
