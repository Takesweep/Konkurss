import { FeedbackData, WeightUpdate, WeightHistory, Subculture } from "@vector-shared/types";
import { INITIAL_SUBCULTURES } from '../config/subcultures.ts';
import { JournalManager } from './JournalManager.ts';

export class WeightUpdateEngine {
	private weightsPath = './data/weights.json';
	private weightHistoryPath = './data/weight_history.json';

	async recalculateAllWeights() {
		try {
			console.log('Starting full recalculation from initial weights...');
			const initialWeights = [...INITIAL_SUBCULTURES];
			const feedbackData = await this.getAllFeedbackData();

			if (feedbackData.length === 0) {
				console.log('No feedback data available for recalculation');
				return [];
			}

			console.log(`Recalculating using ${feedbackData.length} feedback entries...`);

			const updates: WeightUpdate[] = [];
			for (const subculture of initialWeights) {
				const subcultureUpdates = await this.recalculateSubcultureWeights(
					subculture,
					feedbackData
				);
				updates.push(...subcultureUpdates);
			}
			await this.saveRecalculatedWeights(initialWeights, updates);
			await this.saveWeightHistory(updates);

			console.log(`Weight recalculation completed. ${updates.length} weights recalculated.`);
			return updates;

		} catch (error) {
			console.error('Error recalculating weights:', error);
			throw error;
		}
	}

	recalculateSubcultureWeights(
		subculture: Subculture,
		feedbackData: FeedbackData[]
	) {
		const updates: WeightUpdate[] = [];

		const subcultureFeedback = feedbackData
			.flatMap(fd => fd.subcultures)
			.filter(sf => sf.subcultureId === subculture.id);

		if (subcultureFeedback.length === 0) {
			return updates;
		}

		for (const [traitKey, initialWeight] of Object.entries(subculture.weights)) {
			const update = this.calculateFromBaseline(
				subculture.id,
				traitKey,
				initialWeight as number,
				subcultureFeedback
			);

			if (update) {
				updates.push(update);
				subculture.weights[traitKey] = update.newWeight;
			}
		}

		subculture.confidence = Math.min(1.0, subcultureFeedback.length / 50);
		subculture.sampleSize = subcultureFeedback.length;

		return updates;
	}

	calculateFromBaseline(
		subcultureId: string,
		traitKey: string,
		baselineWeight: number,
		feedback: FeedbackData['subcultures']
	) {
		const feedbackSum = feedback.reduce((sum, sf) => {
			const normalizedRating = (sf.accuracyRating - 3) / 2;
			const multiplier = sf.isRealWorldMatch ? 1.5 : 1.0;
			return sum + (normalizedRating * multiplier);
		}, 0);

		const feedbackCount = feedback.length;

		if (feedbackCount === 0) {
			return null;
		}

		const baselineStrength = 10;
		const feedbackStrength = feedbackCount * 0.5;

		const newWeight = (
			baselineStrength * baselineWeight + feedbackSum * feedbackStrength
		) / (baselineStrength + feedbackStrength);

		const smoothedWeight = this.applySmoothing(baselineWeight, newWeight);
		const clampedWeight = Math.max(-1.0, Math.min(1.0, smoothedWeight));
		const confidence = Math.min(1.0, feedbackCount / 20);

		return {
			subcultureId,
			traitKey,
			oldWeight: baselineWeight,
			newWeight: clampedWeight,
			change: clampedWeight - baselineWeight,
			confidence,
			sampleSize: feedbackCount,
			timestamp: new Date().toISOString()
		} as WeightUpdate;
	}

	// calculateWeightUpdate(
	// 	subcultureId: string,
	// 	traitKey: string,
	// 	currentWeight: number,
	// 	feedback: FeedbackData['subcultures']
	// ): WeightUpdate | null {
	// 	return this.calculateFromBaseline(subcultureId, traitKey, currentWeight, feedback);
	// }

	private applySmoothing(oldWeight: number, newWeight: number) {
		// 90% old weight, 10% new weight to prevent dramatic changes
		return oldWeight * 0.9 + newWeight * 0.1;
	}

	async loadCurrentWeights() {
		try {
			const data = await Deno.readTextFile(this.weightsPath);
			const parsed = JSON.parse(data);
			return (parsed.subcultures || INITIAL_SUBCULTURES) as Subculture[];
		} catch (_error) {
			console.log('No saved weights found, using initial weights');
			return INITIAL_SUBCULTURES;
		}
	}

	async saveRecalculatedWeights(weights: Subculture[], updates: WeightUpdate[]) {
		try {
			await Deno.mkdir('./data', { recursive: true });

			const data = {
				subcultures: weights,
				lastUpdated: new Date().toISOString(),
				updateCount: updates.length,
				version: '2.1.0',
				recalculated: true
			};

			await Deno.writeTextFile(this.weightsPath, JSON.stringify(data, null, 2));
			console.log('Weights fully recalculated and saved from baseline');
		} catch (error) {
			console.error('Error saving recalculated weights:', error);
			throw error;
		}
	}

	async saveWeightHistory(updates: WeightUpdate[]) {
		try {
			await Deno.mkdir('./data', { recursive: true });

			let history: WeightHistory;

			try {
				const existingData = await Deno.readTextFile(this.weightHistoryPath);
				history = JSON.parse(existingData);
			} catch {
				history = {
					updates: [],
					lastUpdated: new Date().toISOString(),
					totalUpdates: 0
				};
			}
			history.updates.push(...updates);
			history.lastUpdated = new Date().toISOString();
			history.totalUpdates += updates.length;

			if (history.updates.length > 1000) {
				history.updates = history.updates.slice(-1000);
			}

			await Deno.writeTextFile(this.weightHistoryPath, JSON.stringify(history, null, 2));
		} catch (error) {
			console.error('Error saving weight history:', error);
			throw error;
		}
	}

	async getWeightHistory(limit?: number) {
		try {
			const data = await Deno.readTextFile(this.weightHistoryPath);
			const history = JSON.parse(data) as WeightHistory;

			if (limit) {
				history.updates = history.updates.slice(-limit);
			}

			return history;
		} catch (_error) {
			console.log('No weight history found');
			return {
				updates: [],
				lastUpdated: new Date().toISOString(),
				totalUpdates: 0
			};
		}
	}

	async getWeightChartData(subcultureId?: string, traitKey?: string) {
		try {
			const history = await this.getWeightHistory();

			let filteredUpdates = history.updates;

			if (subcultureId && subcultureId !== 'all') {
				filteredUpdates = filteredUpdates.filter(u => u.subcultureId === subcultureId);
			}

			if (traitKey && traitKey !== 'all') {
				filteredUpdates = filteredUpdates.filter(u => u.traitKey === traitKey);
			}

			const chartData: Record<string, {
				timestamp: string;
				value: number;
				confidence: number;
				change: number;
			}[]> = {};

			filteredUpdates.forEach(update => {
				if (!update.subcultureId || !update.traitKey || !update.timestamp) {
					console.warn('Skipping invalid update:', update);
					return;
				}

				const key = `${update.subcultureId}_${update.traitKey}`;

				if (!chartData[key]) {
					chartData[key] = [];
				}

				chartData[key].push({
					timestamp: update.timestamp,
					value: update.newWeight || 0,
					confidence: update.confidence || 0,
					change: update.change || 0
				});
			});

			return Object.entries(chartData)
				.filter(([key, data]) => data && data.length > 0)
				.map(([key, data]) => ({
					series: key,
					data: data
						.filter(point => point.timestamp && !isNaN(new Date(point.timestamp).getTime()))
						.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
				}));
		} catch (error) {
			console.error('Error getting weight chart data:', error);
			return [];
		}
	}

	private async getAllFeedbackData() {
		try {
			const journalManager = new JournalManager();
			const entries = await journalManager.getPublicEntries();
			return entries
				.filter((entry) => entry.feedback)
				.map((entry) => entry.feedback!);
		} catch (error) {
			console.error('Error getting feedback data:', error);
			return [];
		}
	}
}
