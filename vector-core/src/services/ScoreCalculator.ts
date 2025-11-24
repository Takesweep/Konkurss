import { UserTraits, Subculture, SubcultureScore } from "@vector-shared/types";
import { INITIAL_SUBCULTURES, TRAIT_MAPPINGS } from '../config/subcultures.ts';

export class ScoreCalculator {
	private subcultures: Map<string, Subculture> = new Map();
	private weightsPath = './data/weights.json';

	constructor() {
		this.loadWeights();
	}

	async loadWeights() {
		try {
			const data = await Deno.readTextFile(this.weightsPath);
			const parsed = JSON.parse(data);
			const dynamicSubcultures = parsed.subcultures || INITIAL_SUBCULTURES;
			this.subcultures.clear();
			dynamicSubcultures.forEach((sub: Subculture) => {
				this.subcultures.set(sub.id, sub);
			});

			console.log(`Loaded ${dynamicSubcultures.length} subcultures with dynamic weights`);
		} catch (error) {
			console.log('No dynamic weights found, using initial weights:', error);
			INITIAL_SUBCULTURES.forEach(sub => this.subcultures.set(sub.id, sub));
		}
	}

	calculateCosineSimilarity(
		userVector: number[],
		subcultureVector: number[]
	): number {
		if (userVector.length !== subcultureVector.length) {
			return 0;
		}

		const dotProduct = userVector.reduce((sum, val, i) => sum + val * subcultureVector[i], 0);
		const userMagnitude = Math.sqrt(userVector.reduce((sum, val) => sum + val * val, 0));
		const subcultureMagnitude = Math.sqrt(subcultureVector.reduce((sum, val) => sum + val * val, 0));

		return userMagnitude === 0 || subcultureMagnitude === 0 ? 0 : dotProduct / (userMagnitude * subcultureMagnitude);
	}

	calculateConfidenceInterval(
		similarity: number,
		sampleSize: number
	): { score: number; marginOfError: number; lower: number; upper: number } {
		const n = Math.max(sampleSize, 10);

		const sampleSizeAdjustment = Math.min(1.0, n / 100);
		const adjustedSimilarity = similarity * (0.7 + 0.3 * sampleSizeAdjustment);

		const marginOfError = (1 - sampleSizeAdjustment) * 0.2;

		const adjustedSimilarityPercent = Math.max(0, adjustedSimilarity * 100);
		const marginOfErrorPercent = marginOfError * 100;

		return {
			score: adjustedSimilarityPercent,
			marginOfError: marginOfErrorPercent,
			lower: Math.max(0, adjustedSimilarityPercent - marginOfErrorPercent),
			upper: Math.min(100, adjustedSimilarityPercent + marginOfErrorPercent)
		};
	}

	convertTraitsToVector(traits: UserTraits): number[] {
		const vector: number[] = [];

		for (const [traitKey, mapping] of Object.entries(TRAIT_MAPPINGS)) {
			const value = this.evaluateTraitMapping(traits, mapping);
			vector.push(value);
		}

		return vector;
	}

	private evaluateTraitMapping(traits: UserTraits, mapping: string): number {
		try {
			if (mapping.includes(' === ')) {
				const [path, value] = mapping.split(' === ').map(s => s.trim().replace(/['"]/g, ''));
				const traitValue = this.getNestedValue(traits, path);
				return traitValue === value ? 1 : 0;
			}

			if (mapping.includes(' > ')) {
				const [path, _operator, valueStr] = mapping.split(' ');
				const traitValue = this.getNestedValue(traits, path);
				const value = parseFloat(valueStr);
				return (typeof traitValue === 'number' && traitValue > value) ? 1 : 0;
			}

			if (mapping.includes('.includes')) {
				const [path, value] = mapping.split('.includes').map(s => s.trim().replace(/[()]/g, ''));
				const traitValue = this.getNestedValue(traits, path);
				return (Array.isArray(traitValue) && traitValue.includes(value.replace(/['"]/g, ''))) ? 1 : 0;
			}

			if (typeof this.getNestedValue(traits, mapping) === 'boolean') {
				const traitValue = this.getNestedValue(traits, mapping);
				return traitValue ? 1 : 0;
			}

			const pathParts = mapping.split('.');
			if (pathParts.length >= 3) {
				const expectedValue = pathParts[pathParts.length - 1];
				const traitPath = pathParts.slice(0, -1).join('.');
				const traitValue = this.getNestedValue(traits, traitPath);

				if (traitValue !== undefined && traitValue !== null) {
					return traitValue === expectedValue ? 1 : 0;
				}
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

	calculateScores(userTraits: UserTraits): SubcultureScore[] {
		const scores: SubcultureScore[] = [];

		for (const subculture of this.subcultures.values()) {
			const alignedUserVector: number[] = [];
			const alignedSubcultureVector: number[] = [];

			for (const [traitKey, weight] of Object.entries(subculture.weights)) {
				const mapping = (TRAIT_MAPPINGS as Record<string, string>)[traitKey];
				if (mapping) {
					const userValue = this.evaluateTraitMapping(userTraits, mapping);
					alignedUserVector.push(userValue);
					alignedSubcultureVector.push(weight as number);
				}
			}

			const similarity = this.calculateCosineSimilarity(alignedUserVector, alignedSubcultureVector);
			const confidence = this.calculateConfidenceInterval(similarity, subculture.sampleSize);

			if (scores.length === 0) {
				console.log(`Debug - ${subculture.name}:`, {
					userVector: alignedUserVector,
					subcultureVector: alignedSubcultureVector,
					rawSimilarity: similarity,
					adjustedScore: confidence.score,
					confidence: subculture.confidence
				});
			}

			scores.push({
				subcultureId: subculture.id,
				subcultureName: subculture.name,
				similarity: confidence.score,
				confidenceAdjusted: confidence.score * subculture.confidence,
				confidence: subculture.confidence * 100,
				marginOfError: confidence.marginOfError,
				weights: subculture.weights
			});
		}

		return scores.sort((a, b) => b.confidenceAdjusted - a.confidenceAdjusted);
	}

	getTopMatches(scores: SubcultureScore[], count: number = 3): SubcultureScore[] {
		return scores.slice(0, count);
	}

	getSubculture(subcultureId: string): Subculture | undefined {
		return this.subcultures.get(subcultureId);
	}

	getAllSubcultures(): Subculture[] {
		return Array.from(this.subcultures.values());
	}

	generateTraitAnalysis(userTraits: UserTraits, subculture: Subculture): {
		matches: Array<{ trait: string; weight: number; userValue: number }>;
		conflicts: Array<{ trait: string; weight: number; userValue: number }>;
	} {
		const matches = [];
		const conflicts = [];

		for (const [traitKey, weight] of Object.entries(subculture.weights)) {
			if (Math.abs(weight as number) > 0.01) {
				const mapping = (TRAIT_MAPPINGS as Record<string, string>)[traitKey];
				if (mapping) {
					const userValue = this.evaluateTraitMapping(userTraits, mapping);
					const product = userValue * (weight as number);

					if (product > 0.01) {
						matches.push({
							trait: traitKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
							weight: weight as number,
							userValue
						});
					} else if (product < -0.01) {
						conflicts.push({
							trait: traitKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
							weight: weight as number,
							userValue
						});
					}
				}
			}
		}

		return {
			matches: matches.slice(0, 3),
			conflicts: conflicts.slice(0, 3)
		};
	}

	async reloadWeights(): Promise<void> {
		await this.loadWeights();
	}
}
