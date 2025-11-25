import { UserTraits, Subculture, SubcultureScore, TraitDefinition } from "@vector-shared/types";
import { INITIAL_SUBCULTURES, TRAIT_MAPPINGS } from '../config/subcultures.ts';
import { TRAIT_DEFINITIONS } from '../config/traits.ts';
import { TraitEvaluator } from '../utils/TraitEvaluator.ts';
import { TraitValidationError, ScoreCalculationError, DataLoadError, logError } from '../utils/errors.ts';

export class ScoreCalculator {
	private subcultures: Map<string, Subculture> = new Map();
	private weightsPath = './data/weights.json';
	private weightsLoaded = false;

	constructor() {
		INITIAL_SUBCULTURES.forEach(sub => this.subcultures.set(sub.id, sub));
		this.weightsLoaded = false;
		console.log(`Initialized with ${INITIAL_SUBCULTURES.length} initial subcultures`);
	}

	async ensureWeightsLoaded() {
		if (this.weightsLoaded) {
			return;
		}
		try {
			const data = await Deno.readTextFile(this.weightsPath);
			const parsed = JSON.parse(data);
			const dynamicSubcultures = parsed.subcultures || INITIAL_SUBCULTURES;
			this.subcultures.clear();
			dynamicSubcultures.forEach((sub: Subculture) => {
				this.subcultures.set(sub.id, sub);
			});

			console.log(`Loaded ${dynamicSubcultures.length} subcultures with dynamic weights`);
			console.log(`Subcultures in Map: ${this.subcultures.size}`);
			this.validateTraitMappings();
			this.weightsLoaded = true;
		} catch (error) {
			logError(error, 'ScoreCalculator.ensureWeightsLoaded');
			console.log('No dynamic weights found, using initial weights');
			this.weightsLoaded = true;
		}
	}

	async loadWeights() {
		await this.ensureWeightsLoaded();
	}

	calculateCosineSimilarity(
		userVector: number[],
		subcultureVector: number[]
	) {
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
	) {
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
	validateTraitMappings(): void {
		const errors: string[] = [];

		console.log(`Validating with ${this.subcultures.size} subcultures in Map`);
		for (const subculture of this.subcultures.values()) {
			for (const weightKey of Object.keys(subculture.weights)) {
				if (!(weightKey in TRAIT_MAPPINGS)) {
					errors.push(`Weight key '${weightKey}' in subculture '${subculture.id}' not found in TRAIT_MAPPINGS`);
				}
			}
		}

		const minimalTraits: UserTraits = {
			hair: { style: 'natural', color: 'natural', length: 'medium' },
			bodyType: 'slim',
			features: { glasses: false, freckles: false, stretchMarks: false, crookedTeeth: false, piercings: false, tattoos: false },
			skin: { tone: 'medium', clarity: 'clear' },
			fashion: 'minimalist',
			accessories: { scrunchies: false },
			grooming: 'natural',
			music: 'indie',
			hobbies: { reading: false, gaming: false, art: false, sports: false, gym: false },
			digitalPresence: { tiktok_creator: false, instagram_aesthetic: false, gaming_streams: false, minimal: true },
			fashionConfidence: 0.5,
			gamingFrequency: 0.5,
			socialMediaUsage: 0.5
		};

		for (const [traitKey, mapping] of Object.entries(TRAIT_MAPPINGS)) {
			try {
				const traitPath = ScoreCalculator.extractTraitPath(mapping);
				const traitDef = TRAIT_DEFINITIONS[traitPath];
				this.evaluateTraitMapping(minimalTraits, mapping, traitDef);
			} catch (error) {
				errors.push(`Trait mapping '${traitKey}' has invalid syntax: ${error}`);
			}
		}

		if (errors.length > 0) {
			console.error('Trait mapping validation errors:');
			errors.forEach(error => console.error(`  - ${error}`));
			throw new Error(`Trait mapping validation failed with ${errors.length} errors`);
		}

		console.log('Trait mapping validation passed');
	}

	convertTraitsToVector(traits: UserTraits): number[] {
		this.validateUserTraits(traits);

		const vector: number[] = [];

		for (const [_traitKey, mapping] of Object.entries(TRAIT_MAPPINGS)) {
			const traitPath = ScoreCalculator.extractTraitPath(mapping);
			const traitDef = TRAIT_DEFINITIONS[traitPath as keyof typeof TRAIT_DEFINITIONS];
			const value = this.evaluateTraitMapping(traits, mapping, traitDef);
			vector.push(value);
			console.log(`Trait '${traitPath}' mapped to value: ${value}`);
		}

		return vector;
	}

	private validateUserTraits(traits: UserTraits) {
		const errors: string[] = [];

		const requiredProperties: (keyof UserTraits)[] = [
			'hair',
			'bodyType',
			'features',
			'skin',
			'fashion',
			'accessories',
			'grooming',
			'music',
			'hobbies',
			'digitalPresence',
			'fashionConfidence',
			'gamingFrequency',
			'socialMediaUsage'
		];

		for (const prop of requiredProperties) {
			if (!(prop in traits) || traits[prop] === undefined || traits[prop] === null) {
				errors.push(`Required property '${prop}' is missing or null`);
			}
		}

		if (traits.hair) {
			const requiredHairProps = ['style', 'color', 'length'];
			for (const hairProp of requiredHairProps) {
				if (!(hairProp in traits.hair) || traits.hair[hairProp as keyof typeof traits.hair] === undefined) {
					errors.push(`Required hair property '${hairProp}' is missing`);
				}
			}
		}

		if (traits.features) {
			const requiredFeatureProps = ['glasses', 'freckles', 'stretchMarks', 'crookedTeeth', 'piercings', 'tattoos'];
			for (const featureProp of requiredFeatureProps) {
				if (!(featureProp in traits.features) || traits.features[featureProp as keyof typeof traits.features] === undefined) {
					errors.push(`Required feature property '${featureProp}' is missing`);
				}
			}
		}

		if (traits.skin) {
			const requiredSkinProps = ['tone', 'clarity'];
			for (const skinProp of requiredSkinProps) {
				if (!(skinProp in traits.skin) || traits.skin[skinProp as keyof typeof traits.skin] === undefined) {
					errors.push(`Required skin property '${skinProp}' is missing`);
				}
			}
		}

		if (typeof traits.fashionConfidence !== 'number' || traits.fashionConfidence < 0 || traits.fashionConfidence > 1) {
			errors.push('fashionConfidence must be a number between 0 and 1');
		}

		if (typeof traits.gamingFrequency !== 'number' || traits.gamingFrequency < 0 || traits.gamingFrequency > 1) {
			errors.push('gamingFrequency must be a number between 0 and 1');
		}

		if (typeof traits.socialMediaUsage !== 'number' || traits.socialMediaUsage < 0 || traits.socialMediaUsage > 1) {
			errors.push('socialMediaUsage must be a number between 0 and 1');
		}

		if (errors.length > 0) {
			errors.forEach(error => console.error(`  - ${error}`));
			throw new TraitValidationError(`UserTraits validation failed: ${errors.join(', ')}`, { errors });
		}
	}

	evaluateTraitMapping(traits: UserTraits, mapping: string, traitDef?: TraitDefinition) {
		return TraitEvaluator.evaluate(traits, mapping, traitDef);
	}

	static extractTraitPath(mapping: string): string {
		if (mapping.includes(' === ')) {
			return mapping.split(' === ')[0].trim();
		}

		if (mapping.includes('.includes')) {
			return mapping.split('.includes')[0].trim();
		}

		return mapping.trim();
	}

	async calculateScores(userTraits: UserTraits): Promise<SubcultureScore[]> {
		await this.ensureWeightsLoaded();

		this.validateUserTraits(userTraits);

		console.log('Debug - Input userTraits:', JSON.stringify(userTraits, null, 2));
		console.log(`Debug - Starting score calculation with ${this.subcultures.size} subcultures`);

		const scores: SubcultureScore[] = [];

		for (const subculture of this.subcultures.values()) {
			console.log(`Debug - Processing subculture: ${subculture.id}`);
			const alignedUserVector: number[] = [];
			const alignedSubcultureVector: number[] = [];
			const missingMappings: string[] = [];

			for (const [traitKey, weight] of Object.entries(subculture.weights)) {
				const mapping = (TRAIT_MAPPINGS as Record<string, string>)[traitKey];
				if (mapping) {
					try {
						const traitPath = ScoreCalculator.extractTraitPath(mapping);
						const traitDef = TRAIT_DEFINITIONS[traitPath];
						const userValue = this.evaluateTraitMapping(userTraits, mapping, traitDef);
						alignedUserVector.push(userValue);
						alignedSubcultureVector.push(weight as number);
					} catch (error) {
						console.warn(`Error evaluating trait mapping '${traitKey}' for subculture '${subculture.id}': ${error}`);
						alignedUserVector.push(0);
						alignedSubcultureVector.push(weight as number);
					}
				} else {
					missingMappings.push(traitKey);
				}
			}

			console.log(`Debug - ${subculture.name} mappings:`, {
				totalWeights: Object.keys(subculture.weights).length,
				foundMappings: Object.keys(subculture.weights).length - missingMappings.length,
				missingMappings,
				vectorLength: alignedUserVector.length
			});

			if (missingMappings.length > 0) {
				console.warn(`Subculture '${subculture.id}' has ${missingMappings.length} unmapped trait keys: ${missingMappings.join(', ')}`);
			}

			if (alignedUserVector.length === 0) {
				console.warn(`Subculture '${subculture.id}' has no valid trait mappings`);
				console.warn(`Available weight keys: ${Object.keys(subculture.weights).join(', ')}`);
				continue;
			}

			const similarity = this.calculateCosineSimilarity(alignedUserVector, alignedSubcultureVector);
			const confidence = this.calculateConfidenceInterval(similarity, subculture.sampleSize);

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

		if (scores.length === 0) {
			throw new ScoreCalculationError('No valid subculture scores could be calculated');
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

	generateTraitAnalysis(userTraits: UserTraits, subculture: Subculture) {
		const matches = [];
		const conflicts = [];

		for (const [traitKey, weight] of Object.entries(subculture.weights)) {
			if (Math.abs(weight as number) > 0.01) {
				const mapping = (TRAIT_MAPPINGS as Record<string, string>)[traitKey];
				if (mapping) {
					const traitPath = ScoreCalculator.extractTraitPath(mapping);
					const traitDef = TRAIT_DEFINITIONS[traitPath];
					const userValue = this.evaluateTraitMapping(userTraits, mapping, traitDef);
					const product = userValue * weight;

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
			// matches: matches.slice(0, 3),
			// conflicts: conflicts.slice(0, 3)
			matches: matches,
			conflicts: conflicts
		};
	}

	async reloadWeights(): Promise<void> {
		this.weightsLoaded = false;
		await this.ensureWeightsLoaded();
	}
}

export const mainCalculator = new ScoreCalculator(); // singleton instance
