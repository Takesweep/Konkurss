import { UserTraits } from "@vector-shared/types";
import { INITIAL_SUBCULTURES, TRAIT_MAPPINGS } from '../config/subcultures.ts';
import { JournalManager } from './JournalManager.ts';

export class WeightManager {
	private weights: Map<string, Record<string, number>> = new Map();
	private sampleSizes: Map<string, number> = new Map();
	private confidences: Map<string, number> = new Map();
	private journalManager: JournalManager;

	constructor() {
		this.journalManager = new JournalManager();
		this.initializeWeights();
	}

	private initializeWeights(): void {
		INITIAL_SUBCULTURES.forEach(subculture => {
			this.weights.set(subculture.id, { ...subculture.weights });
			this.sampleSizes.set(subculture.id, subculture.sampleSize);
			this.confidences.set(subculture.id, subculture.confidence);
		});
	}

	updateWeightsBayesian(
		subcultureId: string,
		userTraits: UserTraits,
		userFeedback: 'positive' | 'negative' | 'neutral' = 'neutral',
		hiddenTraits: string[] = []
	): void {
		const currentWeights = this.weights.get(subcultureId);
		const currentSampleSize = this.sampleSizes.get(subcultureId) || 0;

		if (!currentWeights) {
			console.error(`Subculture ${subcultureId} not found`);
			return;
		}

		const userVector = this.convertTraitsToVector(userTraits);
		const traitKeys = Object.keys(TRAIT_MAPPINGS);

		const priorWeight = 1 / (currentSampleSize + 1);
		const likelihoodWeight = currentSampleSize / (currentSampleSize + 1);

		const feedbackMultiplier = userFeedback === 'positive' ? 1.1 :
			userFeedback === 'negative' ? 0.9 : 1.0;

		for (let i = 0; i < traitKeys.length; i++) {
			const traitKey = traitKeys[i];

			if (hiddenTraits.includes(traitKey)) {
				continue;
			}

			const currentWeight = currentWeights[traitKey] || 0;
			const userTraitValue = userVector[i];

			const newWeight = (likelihoodWeight * currentWeight) +
				(priorWeight * userTraitValue * feedbackMultiplier);

			currentWeights[traitKey] = Math.max(-1, Math.min(1, newWeight));
		}

		this.weights.set(subcultureId, currentWeights);
		this.sampleSizes.set(subcultureId, currentSampleSize + 1);

		const newConfidence = Math.min(0.95, 0.1 + (currentSampleSize / 1000));
		this.confidences.set(subcultureId, newConfidence);
	}

	convertTraitsToVector(traits: UserTraits): number[] {
		const vector: number[] = [];

		for (const [, mapping] of Object.entries(TRAIT_MAPPINGS)) {
			const value = this.evaluateTraitMapping(traits, mapping);
			vector.push(value);
		}

		return vector;
	}

	private evaluateTraitMapping(traits: UserTraits, mapping: string): number {
		try {
			if (mapping.includes('===')) {
				const [path, value] = mapping.split(' === ').map(s => s.trim().replace(/['"]/g, ''));
				const traitValue = this.getNestedValue(traits, path);
				return traitValue === value ? 1 : 0;
			}

			if (mapping.includes('>')) {
				const [path, _operator, value] = mapping.split(' ').map(s => s.trim());
				const traitValue = this.getNestedValue(traits, path);
				return (typeof traitValue === 'number' && traitValue > parseInt(value)) ? 1 : 0;
			}

			if (mapping.includes('includes')) {
				const [path, value] = mapping.split('.includes').map(s => s.trim().replace(/[()]/g, ''));
				const traitValue = this.getNestedValue(traits, path);
				return (Array.isArray(traitValue) && traitValue.includes(value.replace(/['"]/g, ''))) ? 1 : 0;
			}

			if (mapping.includes('.')) {
				const traitValue = this.getNestedValue(traits, mapping);
				return (typeof traitValue === 'boolean' ? (traitValue ? 1 : 0) : 0);
			}

			return 0;
		} catch (error) {
			console.error(`Error evaluating trait mapping ${mapping}:`, error);
			return 0;
		}
	}

	private getNestedValue(obj: UserTraits, path: string): unknown {
		return path.split('.').reduce((current: unknown, key) => {
			if (current && typeof current === 'object') {
				return (current as Record<string, unknown>)[key];
			}
			return undefined;
		}, obj);
	}

	getWeights(subcultureId: string): Record<string, number> | undefined {
		return this.weights.get(subcultureId);
	}

	getAllWeights(): Record<string, Record<string, number>> {
		const result: Record<string, Record<string, number>> = {};
		for (const [id, weights] of this.weights.entries()) {
			result[id] = weights;
		}
		return result;
	}

	getSampleSize(subcultureId: string): number {
		return this.sampleSizes.get(subcultureId) || 0;
	}

	getConfidence(subcultureId: string): number {
		return this.confidences.get(subcultureId) || 0.1;
	}

	async updateWeightsFromJournal(): Promise<void> {
		const publicEntries = await this.journalManager.getPublicEntries();

		for (const entry of publicEntries) {
			for (const subcultureId of entry.selectedSubcultures) {
				this.updateWeightsBayesian(subcultureId, entry.traits, 'neutral');
			}
		}
	}

	applyWeightDecay(decayFactor: number = 0.99): void {
		for (const [subcultureId, weights] of this.weights.entries()) {
			const decayedWeights: Record<string, number> = {};
			for (const [trait, weight] of Object.entries(weights)) {
				decayedWeights[trait] = weight * decayFactor;
			}
			this.weights.set(subcultureId, decayedWeights);
		}
	}

	getTraitNames(): string[] {
		return Object.keys(TRAIT_MAPPINGS);
	}

	async saveWeights(): Promise<void> {
		try {
			await Deno.mkdir('./data', { recursive: true });

			const data = {
				weights: Object.fromEntries(this.weights),
				sampleSizes: Object.fromEntries(this.sampleSizes),
				confidences: Object.fromEntries(this.confidences),
				timestamp: new Date().toISOString()
			};

			await Deno.writeTextFile('./data/weights.json', JSON.stringify(data, null, 2));
		} catch (error) {
			console.error('Error saving weights:', error);
		}
	}

	async loadWeights(): Promise<void> {
		try {
			const data = await Deno.readTextFile('./data/weights.json');
			const parsed = JSON.parse(data);

			this.weights = new Map(Object.entries(parsed.weights || {}));
			this.sampleSizes = new Map(Object.entries(parsed.sampleSizes || {}));
			this.confidences = new Map(Object.entries(parsed.confidences || {}));
		} catch (_error) {
			console.log('No saved weights found, using defaults');
			this.initializeWeights();
		}
	}
}
