import { Router } from "@oak/oak";
import { WeightUpdateEngine } from "../services/WeightUpdateEngine.ts";

const router = new Router();
const weightUpdateEngine = new WeightUpdateEngine();

router.post("/weights/update", async (ctx) => {
	try {
		console.log('Admin triggered full weight recalculation...');

		const updates = await weightUpdateEngine.recalculateAllWeights();

		ctx.response.body = {
			success: true,
			message: 'Weights fully recalculated from baseline',
			data: {
				updatesCount: updates.length,
				updates: updates.slice(0, 10),
				timestamp: new Date().toISOString(),
				method: 'full_recalculation'
			}
		};

	} catch (error) {
		console.error('Error recalculating weights:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Failed to recalculate weights'
		};
	}
});

router.get("/weights/chart", async (ctx) => {
	try {
		const subcultureId = ctx.request.url.searchParams.get('subcultureId') || undefined;
		const traitKey = ctx.request.url.searchParams.get('traitKey') || undefined;

		const chartData = await weightUpdateEngine.getWeightChartData(subcultureId, traitKey);

		ctx.response.body = {
			success: true,
			data: {
				chartData,
				filters: {
					subcultureId: subcultureId || 'all',
					traitKey: traitKey || 'all'
				},
				timestamp: new Date().toISOString()
			}
		};

	} catch (error) {
		console.error('Error getting chart data:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Failed to get chart data'
		};
	}
});

router.get("/weights/status", async (ctx) => {
	try {
		const currentWeights = await weightUpdateEngine.loadCurrentWeights();
		const weightHistory = await weightUpdateEngine.getWeightHistory(50);

		const totalWeights = currentWeights.reduce((sum, sub) => sum + Object.keys(sub.weights).length, 0);
		const avgConfidence = currentWeights.reduce((sum, sub) => sum + sub.confidence, 0) / currentWeights.length;
		const totalSampleSize = currentWeights.reduce((sum, sub) => sum + sub.sampleSize, 0);

		const recentUpdates = weightHistory.updates.slice(-10);
		const avgChange = recentUpdates.length > 0
			? recentUpdates.reduce((sum, update) => sum + Math.abs(update.change), 0) / recentUpdates.length
			: 0;

		ctx.response.body = {
			success: true,
			data: {
				summary: {
					totalSubcultures: currentWeights.length,
					totalWeights,
					averageConfidence: Math.round(avgConfidence * 100) / 100,
					totalSampleSize,
					lastUpdated: weightHistory.lastUpdated,
					totalUpdates: weightHistory.totalUpdates
				},
				subcultures: currentWeights.map(sub => ({
					id: sub.id,
					name: sub.name,
					confidence: Math.round(sub.confidence * 100) / 100,
					sampleSize: sub.sampleSize,
					weightCount: Object.keys(sub.weights).length
				})),
				recentActivity: {
					avgChange: Math.round(avgChange * 1000) / 1000,
					recentUpdatesCount: recentUpdates.length,
					lastUpdate: recentUpdates.length > 0 ? recentUpdates[recentUpdates.length - 1].timestamp : null
				}
			}
		};

	} catch (error) {
		console.error('Error getting weight status:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Failed to get weight status'
		};
	}
});

router.get("/weights/history", async (ctx) => {
	try {
		const limit = ctx.request.url.searchParams.get('limit') || '100';

		const history = await weightUpdateEngine.getWeightHistory(parseInt(limit));

		ctx.response.body = {
			success: true,
			data: {
				history,
				pagination: {
					limit: parseInt(limit),
					total: history.totalUpdates,
					returned: history.updates.length
				}
			}
		};

	} catch (error) {
		console.error('Error getting weight history:', error);
		ctx.response.status = 500;
		ctx.response.body = {
			success: false,
			error: 'Failed to get weight history'
		};
	}
});



export default router;
