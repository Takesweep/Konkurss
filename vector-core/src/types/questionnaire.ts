export type {
	Question,
	QuestionnaireResponse,
	ConsentStep,
	ConsentFlow
} from "@vector-shared/types";

import type { Question, ConsentStep } from "@vector-shared/types";

export const QUESTIONNAIRE_QUESTIONS: Question[] = [
	{
		id: 'hair_style',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair style?',
		options: ['Wolf cut', 'Curtain bangs', 'Buzz cut', 'Mullet', 'Beach waves', 'Natural'],
		traitMapping: 'hair.style'
	},
	{
		id: 'hair_color',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair color?',
		options: ['Natural', 'Dyed bright colors', 'Dyed natural colors', 'Bleached', 'Dark'],
		traitMapping: 'hair.color'
	},
	{
		id: 'hair_length',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair length?',
		options: ['Short', 'Medium', 'Long'],
		traitMapping: 'hair.length'
	},
	{
		id: 'has_glasses',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you wear glasses?',
		traitMapping: 'features.glasses'
	},
	{
		id: 'has_freckles',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have freckles?',
		sensitive: true,
		traitMapping: 'features.freckles'
	},
	{
		id: 'has_stretch_marks',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have stretch marks?',
		sensitive: true,
		traitMapping: 'features.stretchMarks'
	},
	{
		id: 'has_crooked_teeth',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have crooked teeth?',
		sensitive: true,
		traitMapping: 'features.crookedTeeth'
	},
	{
		id: 'has_tattoos',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have tattoos?',
		traitMapping: 'features.tattoos'
	},
	{
		id: 'body_type',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your body type?',
		options: ['Athletic', 'Slim', 'Curvy', 'Muscular', 'Soft'],
		traitMapping: 'bodyType'
	},
	{
		id: 'skin_tone',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your skin tone?',
		options: ['Pale', 'Tanned', 'Dark', 'Medium'],
		traitMapping: 'skin.tone'
	},
	{
		id: 'skin_clarity',
		type: 'multiple_choice',
		category: 'physical',
		text: 'How would you describe your skin clarity?',
		options: ['Clear', 'Some acne', 'Scars'],
		traitMapping: 'skin.clarity'
	},

	{
		id: 'fashion_style',
		type: 'multiple_choice',
		category: 'style',
		text: 'What is your primary fashion style?',
		options: ['Thriftcore', 'Streetwear', 'Vintage', 'Minimalist', 'Goth', 'Preppy', 'Athletic'],
		traitMapping: 'fashion'
	},
	{
		id: 'grooming_preference',
		type: 'multiple_choice',
		category: 'style',
		text: 'How would you describe your grooming style?',
		options: ['Natural', 'Heavy makeup', 'No makeup', 'Styled hair'],
		traitMapping: 'grooming'
	},
	{
		id: 'fashion_confidence',
		type: 'slider',
		category: 'style',
		text: 'How confident are you with your fashion choices?',
		min: 0,
		max: 1,
		step: 0.1
	},

	{
		id: 'music_taste',
		type: 'multiple_choice',
		category: 'behavioral',
		text: 'What is your primary music taste?',
		options: ['Hyperpop', 'Metal', 'K-pop', 'Indie', 'Rap', 'Electronic'],
		traitMapping: 'music'
	},
	{
		id: 'is_tiktok_creator',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Are you active on TikTok as a creator?',
		traitMapping: 'digitalPresence'
	},
	{
		id: 'digital_presence',
		type: 'multiple_choice',
		category: 'behavioral',
		text: 'What best describes your digital presence?',
		options: ['TikTok creator', 'Instagram aesthetic', 'Gaming streams', 'Minimal'],
		traitMapping: 'digitalPresence'
	},
	{
		id: 'gaming_frequency',
		type: 'slider',
		category: 'behavioral',
		text: 'How often do you play video games?',
		min: 0,
		max: 1,
		step: 0.1
	},
	{
		id: 'social_media_usage',
		type: 'slider',
		category: 'behavioral',
		text: 'How much time do you spend on social media?',
		min: 0,
		max: 1,
		step: 0.1
	}
];

export const CONSENT_STEPS: ConsentStep[] = [
	{
		id: 'data_usage',
		title: 'Data Usage',
		description: 'Your responses help us understand subculture patterns and improve our matching algorithm.',
		type: 'info',
		required: true
	},
	{
		id: 'privacy_level',
		title: 'Privacy Level',
		description: 'Choose how much of your data you want to contribute to our research.',
		type: 'selection',
		required: true
	},
	{
		id: 'sensitive_traits',
		title: 'Sensitive Information',
		description: 'Some questions ask about sensitive traits. You can choose to hide these from public contributions.',
		type: 'confirmation',
		required: false
	},
	{
		id: 'final_consent',
		title: 'Final Consent',
		description: 'By continuing, you agree to our data usage terms and privacy policy.',
		type: 'confirmation',
		required: true
	}
];
