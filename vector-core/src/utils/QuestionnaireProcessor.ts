import { UserTraits } from "@vector-shared/types"
import { QuestionnaireResponse } from '../types/questionnaire.ts';
import { TRAIT_DEFINITIONS, QUESTIONNAIRE_QUESTIONS } from '../config/traits.ts';
import { TraitValidationError, logError } from './errors.ts';

type HairStyle = UserTraits['hair']['style'];
type HairColor = UserTraits['hair']['color'];
type HairLength = UserTraits['hair']['length'];
type BodyType = UserTraits['bodyType'];
type SkinTone = UserTraits['skin']['tone'];
type SkinClarity = UserTraits['skin']['clarity'];
type Fashion = UserTraits['fashion'];
type Grooming = UserTraits['grooming'];
type Music = UserTraits['music'];


export class QuestionnaireProcessor {
	static convertToUserTraits(responses: QuestionnaireResponse): UserTraits {
		const directTraits = this.processDirectTraits(responses);
		const booleanTraits = this.processBooleanTraits(responses);
		const traits: UserTraits = {
			hair: {
				style: directTraits['hair.style'] as HairStyle || 'natural',
				color: directTraits['hair.color'] as HairColor || 'natural',
				length: directTraits['hair.length'] as HairLength || 'medium',
			},
			bodyType: directTraits['bodyType'] as BodyType || 'slim',
			features: {
				glasses: directTraits['features.glasses'] as boolean || false,
				freckles: directTraits['features.freckles'] as boolean || false,
				stretchMarks: directTraits['features.stretchMarks'] as boolean || false,
				crookedTeeth: directTraits['features.crookedTeeth'] as boolean || false,
				piercings: (directTraits['features.piercings'] as boolean) ?? false,
				tattoos: directTraits['features.tattoos'] as boolean || false,
			},
			skin: {
				tone: directTraits['skin.tone'] as SkinTone || 'medium',
				clarity: directTraits['skin.clarity'] as SkinClarity || 'clear',
			},
			fashion: directTraits['fashion'] as Fashion || 'minimalist',
			accessories: booleanTraits.accessories,
			grooming: directTraits['grooming'] as Grooming || 'natural',
			music: directTraits['music'] as Music || 'indie',
			hobbies: booleanTraits.hobbies,
			digitalPresence: booleanTraits.digitalPresence,
			fashionConfidence: directTraits['fashionConfidence'] as number || 0.5,
			gamingFrequency: directTraits['gaming_frequency'] as number || 0.5,
			socialMediaUsage: directTraits['socialMediaUsage'] as number || 0.5
		};

		return traits;
	}

	private static processDirectTraits(responses: QuestionnaireResponse) {
		const traits: Record<string, unknown> = {};

		for (const [questionId, value] of Object.entries(responses)) {
			const questionDef = this.getQuestionDefinition(questionId);
			if (!questionDef || !questionDef.traitInput) continue;

			const traitPath = questionDef.traitInput as keyof typeof TRAIT_DEFINITIONS;
			const traitDef = this.getTraitDefinition(traitPath);
			if (!traitDef) continue;

			switch (traitDef.type) {
				case 'boolean':
					traits[traitPath] = this.processBooleanValue(value);
					break;
				case 'categorical':
					traits[traitPath] = this.processCategoricalValue(value, traitDef.options || []);
					break;
				case 'numeric':
					traits[traitPath] = this.processNumericValue(value, traitDef.min, traitDef.max);
					break;
				default:
					traits[traitPath] = value;
					break;
			}
		}

		return traits;
	}

	private static processBooleanTraits(responses: QuestionnaireResponse) {
		const accessories = {
			scrunchies: this.processBooleanValue(responses['has_scrunchies'])
		};

		const hobbies = {
			reading: this.processBooleanValue(responses['reads_books']),
			art: this.processBooleanValue(responses['does_art']),
			sports: this.processBooleanValue(responses['plays_sports']),
			gaming: this.processBooleanValue(responses['gaming_frequency']) && typeof responses['gaming_frequency'] === 'number' && responses['gaming_frequency'] > 0.3,
			gym: this.processBooleanValue(responses['gym_frequency']) && typeof responses['gym_frequency'] === 'number' && responses['gym_frequency'] > 0.6
		};

		const digitalPresence = {
			tiktok_creator: this.processBooleanValue(responses['is_tiktok_creator']),
			instagram_aesthetic: this.processBooleanValue(responses['is_instagram_aesthetic']),
			gaming_streams: typeof responses['gaming_frequency'] === 'number' && responses['gaming_frequency'] > 0.7,
			minimal: !this.processBooleanValue(responses['is_tiktok_creator']) && !this.processBooleanValue(responses['is_instagram_aesthetic']) && (typeof responses['gaming_frequency'] !== 'number' || responses['gaming_frequency'] <= 0.7)
		};

		return { accessories, hobbies, digitalPresence };
	}

	private static processBooleanValue(value: unknown) {
		if (typeof value === 'boolean') return value;
		if (typeof value === 'string') {
			return value.toLowerCase() === 'yes' || value.toLowerCase() === 'true';
		}
		if (typeof value === 'number') {
			return value !== 0;
		}
		return false;
	}

	private static processCategoricalValue(value: unknown, options: string[]) {
		let stringValue: string;

		if (Array.isArray(value)) {
			stringValue = String(value[0] || '');
		} else if (typeof value !== 'string') {
			stringValue = String(value);
		} else {
			stringValue = value;
		}

		const normalizedValue = stringValue.toLowerCase().replace(/\s+/g, '_');

		const specialMappings: Record<string, string> = {
			'dyed bright colors': 'dyed_bright',
			'dyed bright': 'dyed_bright',
			'dyed natural colors': 'dyed_natural',
			'dyed natural': 'dyed_natural',
			'acne-prone': 'acne_prone',
			'acne prone': 'acne_prone',
			'none': 'no_makeup',
			'heavy': 'heavy_makeup'
		};

		const mappedValue = specialMappings[stringValue.toLowerCase()] || normalizedValue;

		return options.includes(mappedValue) ? mappedValue : normalizedValue;
	}

	private static processNumericValue(value: unknown, min?: number, max?: number) {
		if (typeof value === 'number') {
			if (min !== undefined && max !== undefined) {
				return Math.max(min, Math.min(max, value));
			}
			return value;
		}
		if (typeof value === 'string') {
			const parsed = parseFloat(value);
			if (!isNaN(parsed)) {
				if (min !== undefined && max !== undefined) {
					return Math.max(min, Math.min(max, parsed));
				}
				return parsed;
			}
		}
		return 0;
	}

	private static getQuestionDefinition(questionId: string) {
		return QUESTIONNAIRE_QUESTIONS.find(q => q.id === questionId);
	}

	private static getTraitDefinition(traitPath: keyof typeof TRAIT_DEFINITIONS) {
		return (TRAIT_DEFINITIONS)[traitPath];
	}

	static validateResponses(responses: QuestionnaireResponse) {
		const errors: string[] = [];
		const requiredTraitInputs = [
			'hair.style',
			'hair.color',
			'bodyType',
			'fashion',
			'music'
		];

		const traitInputToQuestionId: Record<string, string> = {
			'hair.style': 'hair_style',
			'hair.color': 'hair_color',
			'bodyType': 'body_type',
			'fashion': 'fashion_style',
			'music': 'music_taste'
		};

		for (const traitInput of requiredTraitInputs) {
			const questionId = traitInputToQuestionId[traitInput];
			if (questionId && (!responses[questionId] || responses[questionId] === '')) {
				errors.push(`Field ${questionId} (trait: ${traitInput}) is required`);
			}
		}

		for (const [key, value] of Object.entries(responses)) {
			if (value === null || value === undefined) {
				errors.push(`Field ${key} cannot be null or undefined`);
			}
		}

		if (responses.fashion_confidence !== undefined) {
			const confidence = Number(responses.fashion_confidence);
			if (isNaN(confidence) || confidence < 0 || confidence > 1) {
				errors.push('fashion_confidence must be a number between 0 and 1');
			}
		}

		if (responses.gym_frequency !== undefined) {
			const frequency = Number(responses.gym_frequency);
			if (isNaN(frequency) || frequency < 0 || frequency > 1) {
				errors.push('gym_frequency must be a number between 0 and 1');
			}
		}

		if (responses.social_media_usage !== undefined) {
			const usage = Number(responses.social_media_usage);
			if (isNaN(usage) || usage < 0 || usage > 1) {
				errors.push('social_media_usage must be a number between 0 and 1');
			}
		}

		if (errors.length > 0) {
			logError(new TraitValidationError(`Validation failed: ${errors.join(', ')}`, { errors }), 'QuestionnaireProcessor.validateResponses');
		}

		return {
			isValid: errors.length === 0,
			errors
		};
	}
}
