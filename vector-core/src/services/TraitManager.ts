import { TRAIT_DEFINITIONS } from '../config/traits.ts';
import { TraitDefinition } from "@vector-shared/types";

export class TraitManager {
	private traits: Map<string, TraitDefinition> = new Map();

	constructor() {
		this.initializeTraits();
	}

	private initializeTraits(): void {
		Object.values(TRAIT_DEFINITIONS).forEach(trait => {
			this.traits.set(trait.id, trait);
		});
	}

	getAllTraits(): Record<string, TraitDefinition> {
		const result: Record<string, TraitDefinition> = {};
		for (const [id, trait] of this.traits.entries()) {
			result[id] = trait;
		}
		return result;
	}

	getTrait(id: string): TraitDefinition | undefined {
		return this.traits.get(id);
	}

	addTrait(trait: TraitDefinition): void {
		this.traits.set(trait.id, trait);
	}

	removeTrait(id: string): boolean {
		return this.traits.delete(id);
	}

	validateTraitValue(traitId: string, value: unknown): { valid: boolean; error?: string } {
		const trait = this.getTrait(traitId);
		if (!trait) {
			return { valid: false, error: `Trait ${traitId} not found` };
		}

		switch (trait.type) {
			case 'boolean':
				if (typeof value !== 'boolean') {
					return { valid: false, error: `${traitId} must be a boolean` };
				}
				break;

			case 'numeric':
				if (typeof value !== 'number') {
					return { valid: false, error: `${traitId} must be a number` };
				}
				if (trait.min !== undefined && value < trait.min) {
					return { valid: false, error: `${traitId} must be at least ${trait.min}` };
				}
				if (trait.max !== undefined && value > trait.max) {
					return { valid: false, error: `${traitId} must be at most ${trait.max}` };
				}
				break;

			case 'categorical':
				if (typeof value !== 'string') {
					return { valid: false, error: `${traitId} must be a string` };
				}
				if (trait.options && !trait.options.includes(value)) {
					return {
						valid: false,
						error: `${traitId} must be one of: ${trait.options.join(', ')}`
					};
				}
				break;

			default:
				return { valid: false, error: `Unknown trait type: ${trait.type}` };
		}

		return { valid: true };
	}

	normalizeTraits(userTraits: Record<string, unknown>): Record<string, number> {
		const normalized: Record<string, number> = {};

		for (const [traitId, value] of Object.entries(userTraits)) {
			const trait = this.getTrait(traitId);
			if (!trait) continue;

			switch (trait.type) {
				case 'boolean':
					normalized[traitId] = value ? 1 : 0;
					break;

				case 'numeric': {
					const min = trait.min || 0;
					const max = trait.max || 1;
					const range = max - min;
					normalized[traitId] = range > 0 ? ((value as number) - min) / range : 0;
					break;
				}

				case 'categorical':
					if (trait.options) {
						trait.options.forEach((option, index) => {
							const key = `${traitId}_${option}`;
							normalized[key] = value === option ? 1 : 0;
						});
					}
					break;
			}
		}

		return normalized;
	}

	getTraitsByCategory(category: 'physical' | 'style' | 'behavioral'): TraitDefinition[] {
		return Array.from(this.traits.values()).filter(trait => trait.category === category);
	}

	getSensitiveTraits(): TraitDefinition[] {
		return Array.from(this.traits.values()).filter(trait => trait.sensitive);
	}

	getTraitCategories(): ('physical' | 'style' | 'behavioral')[] {
		return ['physical', 'style', 'behavioral'];
	}

	async saveTraits(): Promise<void> {
		try {
			await Deno.mkdir('./data', { recursive: true });

			const data = {
				traits: Object.fromEntries(this.traits),
				timestamp: new Date().toISOString()
			};

			await Deno.writeTextFile('./data/traits.json', JSON.stringify(data, null, 2));
		} catch (error) {
			console.error('Error saving traits:', error);
		}
	}

	async loadTraits(): Promise<void> {
		try {
			const data = await Deno.readTextFile('./data/traits.json');
			const parsed = JSON.parse(data);

			this.traits = new Map(Object.entries(parsed.traits || {}));
		} catch (_error) {
			console.log('No saved traits found, using defaults');
			this.initializeTraits();
		}
	}

	convertQuestionnaireResponse(responses: Record<string, unknown>): Record<string, unknown> {
		const converted: Record<string, unknown> = {};

		for (const [questionId, answer] of Object.entries(responses)) {
			const trait = this.getTrait(questionId);
			if (!trait) continue;

			switch (trait.type) {
				case 'boolean':
					converted[questionId] = Boolean(answer);
					break;

				case 'numeric':
					converted[questionId] = Number(answer);
					break;

				case 'categorical': {
					if (typeof answer === 'string' && trait.options) {
						const _index = trait.options.indexOf(answer);
						converted[questionId] = _index >= 0 ? trait.options[_index] : answer;
					} else {
						converted[questionId] = answer;
					}
					break;
				}
			}
		}

		return converted;
	}

	getTraitStats(): Record<string, {
		type: string;
		category: string;
		sensitive: boolean;
		options?: string[]
	}> {
		const stats: Record<string, {
			type: string;
			category: string;
			sensitive: boolean;
			options?: string[]
		}> = {};

		for (const [id, trait] of this.traits.entries()) {
			stats[id] = {
				type: trait.type,
				category: trait.category,
				sensitive: trait.sensitive || false,
				options: trait.options
			};
		}

		return stats;
	}
}
