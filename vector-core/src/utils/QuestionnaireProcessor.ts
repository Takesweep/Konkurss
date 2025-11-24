import { UserTraits } from "@vector-shared/types"
import { QuestionnaireResponse } from '../types/questionnaire.ts';

type HairStyle = 'wolf_cut' | 'curtain_bangs' | 'buzz_cut' | 'mullet' | 'beach_waves' | 'natural';
type HairColor = 'natural' | 'dyed_bright' | 'dyed_natural' | 'bleached' | 'dark';
type HairLength = 'short' | 'medium' | 'long';
type BodyType = 'athletic' | 'slim' | 'curvy' | 'muscular' | 'soft';
type SkinTone = 'pale' | 'tanned' | 'dark' | 'medium';
type SkinClarity = 'clear' | 'acne' | 'scars';
type Fashion = 'thriftcore' | 'streetwear' | 'vintage' | 'minimalist' | 'goth' | 'preppy' | 'athletic';
type Grooming = 'natural' | 'heavy_makeup' | 'no_makeup' | 'styled_hair';
type Music = 'hyperpop' | 'metal' | 'k_pop' | 'indie' | 'rap' | 'electronic';
type DigitalPresence = 'tiktok_creator' | 'instagram_aesthetic' | 'gaming_streams' | 'minimal';

export class QuestionnaireProcessor {
	static convertToUserTraits(responses: QuestionnaireResponse): UserTraits {
		const traits: UserTraits = {
			hair: {
				style: this.getMultipleChoiceValue(responses, 'hair_style', 'natural') as HairStyle,
				color: this.getMultipleChoiceValue(responses, 'hair_color', 'natural') as HairColor,
				length: this.getMultipleChoiceValue(responses, 'hair_length', 'medium') as HairLength,
			},
			bodyType: this.getMultipleChoiceValue(responses, 'body_type', 'slim') as BodyType,
			features: {
				glasses: this.getYesNoValue(responses, 'has_glasses', false),
				freckles: this.getYesNoValue(responses, 'has_freckles', false),
				stretchMarks: this.getYesNoValue(responses, 'has_stretch_marks', false),
				crookedTeeth: this.getYesNoValue(responses, 'has_crooked_teeth', false),
				piercings: this.getPiercingsValue(responses),
				tattoos: this.getYesNoValue(responses, 'has_tattoos', false),
			},
			skin: {
				tone: this.getMultipleChoiceValue(responses, 'skin_tone', 'medium') as SkinTone,
				clarity: this.getMultipleChoiceValue(responses, 'skin_clarity', 'clear') as SkinClarity,
			},
			fashion: this.getMultipleChoiceValue(responses, 'fashion_style', 'minimalist') as Fashion,
			accessories: this.getAccessoriesValue(responses),
			grooming: this.getMakeupValue(responses, 'makeup_preference', 'natural') as Grooming,
			music: this.getMultipleChoiceValue(responses, 'music_taste', 'indie') as Music,
			hobbies: this.getHobbiesValue(responses),
			digitalPresence: this.getDigitalPresenceValue(responses),
			fashionConfidence: this.getSliderValue(responses, 'fashion_confidence', 0.5),
			gamingFrequency: this.getSliderValue(responses, 'gaming_frequency', 0.5),
			socialMediaUsage: this.getSliderValue(responses, 'social_media_usage', 0.5),
		};

		return traits;
	}

	private static getYesNoValue(
		responses: QuestionnaireResponse,
		key: string,
		defaultValue: boolean
	): boolean {
		const value = responses[key];
		if (typeof value === 'boolean') return value;
		if (typeof value === 'string') {
			return value.toLowerCase() === 'yes' || value.toLowerCase() === 'true';
		}
		return defaultValue;
	}

	private static getMultipleChoiceValue(
		responses: QuestionnaireResponse,
		key: string,
		defaultValue: string
	): string {
		const value = responses[key];
		if (typeof value === 'string') {
			if (key === 'hair_color') {
				return this.mapHairColor(value.toLowerCase());
			}
			return value.toLowerCase().replace(/\s+/g, '_');
		}
		if (typeof value === 'number') {
			return value.toString().toLowerCase().replace(/\s+/g, '_');
		}
		if (typeof value === 'boolean') {
			return value.toString().toLowerCase().replace(/\s+/g, '_');
		}
		if (Array.isArray(value) && value.length > 0) {
			const firstValue = value[0] as string | number | boolean;
			if (typeof firstValue === 'string') {
				if (key === 'hair_color') {
					return this.mapHairColor(firstValue.toLowerCase());
				}
				return firstValue.toLowerCase().replace(/\s+/g, '_');
			} else if (typeof firstValue === 'number') {
				return firstValue.toString().toLowerCase().replace(/\s+/g, '_');
			} else if (typeof firstValue === 'boolean') {
				return firstValue.toString().toLowerCase().replace(/\s+/g, '_');
			}
		}
		return defaultValue;
	}

	private static mapHairColor(value: string): string {
		const colorMap: { [key: string]: string } = {
			'natural': 'natural',
			'dyed bright colors': 'dyed_bright',
			'dyed natural colors': 'dyed_natural',
			'bleached': 'bleached',
			'dark': 'dark'
		};
		return colorMap[value] || 'natural';
	}

	private static mapMakeupPreference(value: string): string {
		const makeupMap: { [key: string]: string } = {
			'none': 'no_makeup',
			'natural look': 'natural',
			'moderate': 'natural',
			'heavy': 'heavy'
		};
		return makeupMap[value.toLowerCase()] || 'natural';
	}

	private static getSliderValue(
		responses: QuestionnaireResponse,
		key: string,
		defaultValue: number
	): number {
		const value = responses[key];
		if (typeof value === 'number') return value;
		if (typeof value === 'string') {
			const parsed = parseFloat(value);
			return isNaN(parsed) ? defaultValue : parsed;
		}
		return defaultValue;
	}

	private static getDigitalPresenceValue(responses: QuestionnaireResponse): DigitalPresence {
		const digitalPresenceResponse = responses['digital_presence'];
		if (digitalPresenceResponse && typeof digitalPresenceResponse === 'string') {
			const normalized = digitalPresenceResponse.toLowerCase().replace(/\s+/g, '_');
			if (['tiktok_creator', 'instagram_aesthetic', 'gaming_streams', 'minimal'].includes(normalized)) {
				return normalized as DigitalPresence;
			}
		}

		const isTiktokCreator = responses['is_tiktok_creator'];
		if (isTiktokCreator === true || (typeof isTiktokCreator === 'string' && isTiktokCreator.toLowerCase() === 'yes')) {
			return 'tiktok_creator';
		}
		return 'minimal';
	}

	private static getAccessoriesValue(responses: QuestionnaireResponse): string[] {
		const accessories: string[] = [];

		const hasScrunchies = responses['has_scrunchies'];
		if (hasScrunchies === true || (typeof hasScrunchies === 'string' && hasScrunchies.toLowerCase() === 'yes')) {
			accessories.push('scrunchies');
		}

		return accessories;
	}

	private static getMakeupValue(
		responses: QuestionnaireResponse,
		key: string,
		defaultValue: string
	): string {
		const value = responses[key];
		if (typeof value === 'string') {
			return this.mapMakeupPreference(value);
		}
		return defaultValue;
	}

	private static getHobbiesValue(responses: QuestionnaireResponse): string[] {
		const hobbies: string[] = [];

		const readsBooks = responses['reads_books'];
		if (readsBooks === true || (typeof readsBooks === 'string' && readsBooks.toLowerCase() === 'yes')) {
			hobbies.push('reading');
		}

		const gamingFreq = responses['gaming_frequency'];
		if (typeof gamingFreq === 'number' && gamingFreq > 0.6) {
			hobbies.push('gaming');
		}

		const gymFreq = responses['gym_frequency'];
		if (typeof gymFreq === 'number' && gymFreq > 0.6) {
			hobbies.push('gym');
		}

		return hobbies;
	}

	private static getPiercingsValue(responses: QuestionnaireResponse): string[] {
		const hasPiercings = responses['has_piercings'];
		if (hasPiercings === true || (typeof hasPiercings === 'string' && hasPiercings.toLowerCase() === 'yes')) {
			return ['piercing'];
		}
		return [];
	}

	static validateResponses(responses: QuestionnaireResponse): {
		isValid: boolean;
		errors: string[];
	} {
		const errors: string[] = [];

		const requiredFields = [
			'hair_style',
			'hair_color',
			'body_type',
			'fashion_style',
			'music_taste'
		];

		for (const field of requiredFields) {
			if (!responses[field] || responses[field] === '') {
				errors.push(`Field ${field} is required`);
			}
		}

		for (const [key, value] of Object.entries(responses)) {
			if (value === null || value === undefined) {
				errors.push(`Field ${key} cannot be null or undefined`);
			}
		}

		return {
			isValid: errors.length === 0,
			errors
		};
	}
}
