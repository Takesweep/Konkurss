import { WeightUpdate } from "@vector-shared/types";
import { WeightUpdateEngine } from "../services/WeightUpdateEngine.ts";

export class BatchJobManager {
	private weightUpdateEngine: WeightUpdateEngine;
	private batchInterval: number | null = null;

	constructor() {
		this.weightUpdateEngine = new WeightUpdateEngine();
	}

	startBatchJob(intervalMinutes: number = 60) {
		console.log(`Starting batch job with ${intervalMinutes} minute intervals`);
		this.stopBatchJob();
		this.runWeightUpdate();

		this.batchInterval = setInterval(() => {
			this.runWeightUpdate();
		}, intervalMinutes * 60 * 1000);

		console.log(`Batch job scheduled to run every ${intervalMinutes} minutes`);
	}

	stopBatchJob() {
		if (this.batchInterval) {
			clearInterval(this.batchInterval);
			this.batchInterval = null;
			console.log('Batch job stopped');
		}
	}

	async runWeightUpdate() {
		try {
			console.log('Running scheduled weight update...');
			const startTime = Date.now();

			const updates = await this.weightUpdateEngine.recalculateAllWeights();

			const endTime = Date.now();
			const duration = endTime - startTime;

			console.log(`Weight update completed in ${duration}ms`);
			console.log(`Updated ${updates.length} weights across ${new Set(updates.map(u => u.subcultureId)).size} subcultures`);

			const updatesBySubculture = updates.reduce((acc, update) => {
				if (!acc[update.subcultureId]) {
					acc[update.subcultureId] = [];
				}
				acc[update.subcultureId].push(update);
				return acc;
			}, {} as Record<string, WeightUpdate[]>);

			Object.entries(updatesBySubculture).forEach(([subcultureId, subUpdates]) => {
				const avgChange = subUpdates.reduce((sum, u) => sum + Math.abs(u.change), 0) / subUpdates.length;
				console.log(`  ${subcultureId}: ${subUpdates.length} updates, avg change: ${avgChange.toFixed(3)}`);
			});
		} catch (error) {
			console.error('Batch weight update failed:', error);
		}
	}

	async runManualUpdate() {
		console.log('Running manual weight update...');
		await this.runWeightUpdate();
	}

	getStatus(): {
		isRunning: boolean;
		lastUpdate?: string;
		nextUpdate?: string;
	} {
		return {
			isRunning: this.batchInterval !== null,
			lastUpdate: new Date().toISOString(),
			nextUpdate: this.batchInterval
				? new Date(Date.now() + 60000).toISOString()
				: undefined
		};
	}
}

export const batchJobManager = new BatchJobManager();
