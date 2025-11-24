import { Question } from "@vector-shared/types";

export const QUESTIONNAIRE_QUESTIONS: Question[] = [
	{
		id: 'hair_style',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair style?',
		options: ['Wolf cut', 'Curtain bangs', 'Buzz cut', 'Mullet', 'Beach waves', 'Natural']
	},
	{
		id: 'hair_color',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair color?',
		options: ['Natural', 'Dyed bright colors', 'Dyed natural colors', 'Bleached', 'Dark']
	},
	{
		id: 'hair_length',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair length?',
		options: ['Short', 'Medium', 'Long']
	},
	{
		id: 'has_glasses',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you wear glasses?'
	},
	{
		id: 'has_freckles',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have freckles?',
		sensitive: true
	},
	{
		id: 'has_stretch_marks',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have stretch marks?',
		sensitive: true
	},
	{
		id: 'has_crooked_teeth',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have crooked teeth?',
		sensitive: true
	},
	{
		id: 'has_piercings',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have any piercings?'
	},
	{
		id: 'has_tattoos',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have any tattoos?'
	},
	{
		id: 'skin_tone',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your skin tone?',
		options: ['Pale', 'Tanned', 'Dark', 'Medium']
	},
	{
		id: 'skin_clarity',
		type: 'multiple_choice',
		category: 'physical',
		text: 'How would you describe your skin clarity?',
		options: ['Clear', 'Some acne', 'Acne-prone', 'Scars'],
		sensitive: true
	},
	{
		id: 'body_type',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your body type?',
		options: ['Athletic', 'Slim', 'Curvy', 'Muscular', 'Soft'],
		sensitive: true
	},

	{
		id: 'fashion_style',
		type: 'multiple_choice',
		category: 'style',
		text: 'What is your primary fashion style?',
		options: ['Thriftcore', 'Streetwear', 'Vintage', 'Minimalist', 'Goth', 'Preppy', 'Athletic']
	},
	{
		id: 'makeup_preference',
		type: 'multiple_choice',
		category: 'style',
		text: 'How much makeup do you typically wear?',
		options: ['None', 'Natural look', 'Moderate', 'Heavy']
	},
	{
		id: 'has_scrunchies',
		type: 'yes_no',
		category: 'style',
		text: 'Do you own or wear scrunchies?'
	},
	{
		id: 'fashion_confidence',
		type: 'slider',
		category: 'style',
		text: 'How confident are you in your fashion choices?',
		min: 0,
		max: 1,
		step: 0.1
	},

	{
		id: 'music_taste',
		type: 'multiple_choice',
		category: 'behavioral',
		text: 'What is your primary music taste?',
		options: ['Hyperpop', 'Metal', 'K-pop', 'Indie', 'Rap', 'Electronic']
	},
	{
		id: 'is_tiktok_creator',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Are you active on TikTok as a creator?'
	},
	{
		id: 'is_instagram_aesthetic',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Do you maintain an aesthetic-focused Instagram account?'
	},
	{
		id: 'is_gamer',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Do you regularly play video games?'
	},
	{
		id: 'reads_books',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Do you read books regularly?'
	},
	{
		id: 'gym_frequency',
		type: 'slider',
		category: 'behavioral',
		text: 'How often do you go to the gym or exercise?',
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

export const TRAIT_DEFINITIONS = {
	'hair_style': {
		id: 'hair_style',
		description: 'Hair style preference',
		category: 'physical' as const,
		type: 'categorical' as const,
		options: ['wolf_cut', 'curtain_bangs', 'buzz_cut', 'mullet', 'beach_waves', 'natural']
	},
	'hair_color': {
		id: 'hair_color',
		description: 'Hair color',
		category: 'physical' as const,
		type: 'categorical' as const,
		options: ['natural', 'dyed_bright', 'dyed_natural', 'bleached', 'dark']
	},
	'hair_length': {
		id: 'hair_length',
		description: 'Hair length',
		category: 'physical' as const,
		type: 'categorical' as const,
		options: ['short', 'medium', 'long']
	},
	'has_glasses': {
		id: 'has_glasses',
		description: 'Wears glasses',
		category: 'physical' as const,
		type: 'boolean' as const
	},
	'has_freckles': {
		id: 'has_freckles',
		description: 'Has freckles',
		category: 'physical' as const,
		type: 'boolean' as const,
		sensitive: true
	},
	'has_stretch_marks': {
		id: 'has_stretch_marks',
		description: 'Has stretch marks',
		category: 'physical' as const,
		type: 'boolean' as const,
		sensitive: true
	},
	'has_crooked_teeth': {
		id: 'has_crooked_teeth',
		description: 'Has crooked teeth',
		category: 'physical' as const,
		type: 'boolean' as const,
		sensitive: true
	},
	'has_piercings': {
		id: 'has_piercings',
		description: 'Has piercings',
		category: 'physical' as const,
		type: 'boolean' as const
	},
	'has_tattoos': {
		id: 'has_tattoos',
		description: 'Has tattoos',
		category: 'physical' as const,
		type: 'boolean' as const
	},
	'skin_tone': {
		id: 'skin_tone',
		description: 'Skin tone',
		category: 'physical' as const,
		type: 'categorical' as const,
		options: ['pale', 'tanned', 'dark', 'medium']
	},
	'skin_clarity': {
		id: 'skin_clarity',
		description: 'Skin clarity',
		category: 'physical' as const,
		type: 'categorical' as const,
		options: ['clear', 'acne', 'scars'],
		sensitive: true
	},
	'body_type': {
		id: 'body_type',
		description: 'Body type',
		category: 'physical' as const,
		type: 'categorical' as const,
		options: ['athletic', 'slim', 'curvy', 'muscular', 'soft'],
		sensitive: true
	},

	'fashion_style': {
		id: 'fashion_style',
		description: 'Fashion style',
		category: 'style' as const,
		type: 'categorical' as const,
		options: ['thriftcore', 'streetwear', 'vintage', 'minimalist', 'goth', 'preppy', 'athletic']
	},
	'makeup_preference': {
		id: 'makeup_preference',
		description: 'Makeup preference',
		category: 'style' as const,
		type: 'categorical' as const,
		options: ['no_makeup', 'natural', 'moderate', 'heavy']
	},
	'has_scrunchies': {
		id: 'has_scrunchies',
		description: 'Owns scrunchies',
		category: 'style' as const,
		type: 'boolean' as const
	},
	'fashion_confidence': {
		id: 'fashion_confidence',
		description: 'Fashion confidence',
		category: 'style' as const,
		type: 'numeric' as const,
		min: 0,
		max: 1
	},

	'music_taste': {
		id: 'music_taste',
		description: 'Music taste',
		category: 'behavioral' as const,
		type: 'categorical' as const,
		options: ['hyperpop', 'metal', 'k_pop', 'indie', 'rap', 'electronic']
	},
	'is_tiktok_creator': {
		id: 'is_tiktok_creator',
		description: 'TikTok creator',
		category: 'behavioral' as const,
		type: 'boolean' as const
	},
	'is_instagram_aesthetic': {
		id: 'is_instagram_aesthetic',
		description: 'Instagram aesthetic',
		category: 'behavioral' as const,
		type: 'boolean' as const
	},
	'is_gamer': {
		id: 'is_gamer',
		description: 'Regular gamer',
		category: 'behavioral' as const,
		type: 'boolean' as const
	},
	'reads_books': {
		id: 'reads_books',
		description: 'Regular reader',
		category: 'behavioral' as const,
		type: 'boolean' as const
	},
	'gym_frequency': {
		id: 'gym_frequency',
		description: 'Gym frequency',
		category: 'behavioral' as const,
		type: 'numeric' as const,
		min: 0,
		max: 1
	},
	'social_media_usage': {
		id: 'social_media_usage',
		description: 'Social media usage',
		category: 'behavioral' as const,
		type: 'numeric' as const,
		min: 0,
		max: 1
	}
};
