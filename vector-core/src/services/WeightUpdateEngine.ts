import { WeightUpdate, WeightHistory, Subculture, JournalEntry, UserTraits, SubcultureFeedback } from "@vector-shared/types";
import { INITIAL_SUBCULTURES, TRAIT_MAPPINGS } from '../config/subcultures.ts';
import { JournalManager } from './JournalManager.ts';
import { mainCalculator, ScoreCalculator } from './ScoreCalculator.ts';
import { TRAIT_DEFINITIONS } from "../config/traits.ts";

export class WeightUpdateEngine {
	private weightsPath = './data/weights.json';
	private weightHistoryPath = './data/weight_history.json';

	async recalculateAllWeights() {
		try {
			console.log('Starting full recalculation from initial weights...');
			const initialWeights = [...INITIAL_SUBCULTURES];
			const journalEntries = await this.getAllJournalEntriesWithFeedback();

			if (journalEntries.length === 0) {
				console.log('No feedback data available for recalculation');
				return [];
			}

			console.log(`Recalculating using ${journalEntries.length} journal entries with feedback...`);

			const updates: WeightUpdate[] = [];
			for (const subculture of initialWeights) {
				const subcultureUpdates = await this.recalculateSubcultureWeights(
					subculture,
					journalEntries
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
		journalEntries: JournalEntry[]
	) {
		const updates: WeightUpdate[] = [];
		const entriesWithFeedback = journalEntries.filter(entry =>
			entry.feedback && entry.feedback.subcultures.some((sf) => sf.subcultureId === subculture.id)
		);

		if (entriesWithFeedback.length === 0) {
			return updates;
		}

		for (const [traitKey, initialWeight] of Object.entries(subculture.weights)) {
			const update = this.calculateFromBaseline(
				subculture.id,
				traitKey,
				initialWeight as number,
				entriesWithFeedback
			);

			if (update) {
				updates.push(update);
				subculture.weights[traitKey] = update.newWeight;
			}
		}

		const subcultureFeedback = entriesWithFeedback
			.flatMap(entry => entry.feedback?.subcultures || [] as SubcultureFeedback[])
			.filter((sf) => sf.subcultureId === subculture.id);

		subculture.confidence = Math.min(1.0, subcultureFeedback.length / 50);
		subculture.sampleSize = subcultureFeedback.length;

		return updates;
	}

	calculateFromBaseline(
		subcultureId: string,
		traitKey: string,
		baselineWeight: number,
		journalEntries: JournalEntry[]
	) {
		const relevantEntries = journalEntries.filter(entry =>
			entry.feedback && entry.feedback.subcultures.some((sf) => sf.subcultureId === subcultureId)
		);

		if (relevantEntries.length === 0) {
			return null;
		}

		let feedbackSum = 0;
		let feedbackCount = 0;

		for (const entry of relevantEntries) {
			if (!entry.feedback) continue;

			const subcultureFeedback = entry.feedback.subcultures.find((sf) => sf.subcultureId === subcultureId);
			if (!subcultureFeedback) continue;

			if (!this.userHasTrait(entry.traits, traitKey)) {
				continue;
			}

			const normalizedRating = (subcultureFeedback.accuracyRating - 3) / 2;
			const multiplier = subcultureFeedback.isRealWorldMatch ? 1.5 : 1.0;
			feedbackSum += normalizedRating * multiplier;
			feedbackCount++;
		}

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
				isInitial?: boolean;
			}[]> = {};

			const subculturesToAdd = subcultureId && subcultureId !== 'all'
				? INITIAL_SUBCULTURES.filter(sub => sub.id === subcultureId)
				: INITIAL_SUBCULTURES;

			subculturesToAdd.forEach(subculture => {
				Object.entries(subculture.weights).forEach(([trait, weight]) => {
					if (traitKey && traitKey !== 'all' && trait !== traitKey) {
						return;
					}

					const key = `${subculture.id}_${trait}`;
					if (!chartData[key]) {
						chartData[key] = [];
					}

					chartData[key].push({
						timestamp: new Date(0).toISOString(),
						value: weight as number,
						confidence: subculture.confidence || 0.5,
						change: 0,
						isInitial: true
					});
				});
			});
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
					change: update.change || 0,
					isInitial: false
				});
			});

			return Object.entries(chartData)
				.filter(([_key, data]) => data && data.length > 0)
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

	private async getAllJournalEntriesWithFeedback() {
		try {
			const journalManager = new JournalManager();
			const entries = await journalManager.getPublicEntries();
			return entries
				.filter((entry) => entry.feedback && !entry.deleted);
		} catch (error) {
			console.error('Error getting journal entries with feedback:', error);
			return [];
		}
	}

	private userHasTrait(traits: UserTraits | null | undefined, traitKey: string) {
		if (!traits) {
			return false;
		}

		const mapping = (TRAIT_MAPPINGS as Record<string, string>)[traitKey];
		if (!mapping) {
			return false;
		}
		return mainCalculator.evaluateTraitMapping(traits, mapping, TRAIT_DEFINITIONS[ScoreCalculator.extractTraitPath(mapping) as keyof typeof TRAIT_DEFINITIONS]) === 1;
	}
}
