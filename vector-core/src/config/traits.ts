import { Question, TraitDefinition } from "@vector-shared/types";

export const QUESTIONNAIRE_QUESTIONS: Question[] = [
	{
		id: 'hair_style',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair style?',
		options: ['Wolf cut', 'Curtain bangs', 'Buzz cut', 'Mullet', 'Beach waves', 'Natural'],
		traitInput: 'hair.style'
	},
	{
		id: 'hair_color',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair color?',
		options: ['Natural', 'Dyed bright colors', 'Dyed natural colors', 'Bleached', 'Dark'],
		traitInput: 'hair.color'
	},
	{
		id: 'hair_length',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your hair length?',
		options: ['Short', 'Medium', 'Long'],
		traitInput: 'hair.length'
	},
	{
		id: 'has_glasses',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you wear glasses?',
		traitInput: 'features.glasses'
	},
	{
		id: 'has_freckles',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have freckles?',
		sensitive: true,
		traitInput: 'features.freckles'
	},
	{
		id: 'has_stretch_marks',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have stretch marks?',
		sensitive: true,
		traitInput: 'features.stretchMarks'
	},
	{
		id: 'has_crooked_teeth',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have crooked teeth?',
		sensitive: true,
		traitInput: 'features.crookedTeeth'
	},
	{
		id: 'has_piercings',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have any piercings?',
		traitInput: 'features.piercings'
	},
	{
		id: 'has_tattoos',
		type: 'yes_no',
		category: 'physical',
		text: 'Do you have any tattoos?',
		traitInput: 'features.tattoos'
	},
	{
		id: 'skin_tone',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your skin tone?',
		options: ['Pale', 'Tanned', 'Dark', 'Medium'],
		traitInput: 'skin.tone'
	},
	{
		id: 'skin_clarity',
		type: 'multiple_choice',
		category: 'physical',
		text: 'How would you describe your skin clarity?',
		options: ['Clear', 'Some acne', 'Acne-prone', 'Scars'],
		sensitive: true,
		traitInput: 'skin.clarity'
	},
	{
		id: 'body_type',
		type: 'multiple_choice',
		category: 'physical',
		text: 'What is your body type?',
		options: ['Athletic', 'Slim', 'Curvy', 'Muscular', 'Soft'],
		sensitive: true,
		traitInput: 'bodyType'
	},

	{
		id: 'fashion_style',
		type: 'multiple_choice',
		category: 'style',
		text: 'What is your primary fashion style?',
		options: ['Thriftcore', 'Streetwear', 'Vintage', 'Minimalist', 'Goth', 'Preppy', 'Athletic'],
		traitInput: 'fashion'
	},
	{
		id: 'makeup_preference',
		type: 'multiple_choice',
		category: 'style',
		text: 'How much makeup do you typically wear?',
		options: ['None', 'Natural look', 'Moderate', 'Heavy'],
		traitInput: 'grooming'
	},
	{
		id: 'has_scrunchies',
		type: 'yes_no',
		category: 'style',
		text: 'Do you own or wear scrunchies?',
		traitInput: 'accessories.scrunchies'
	},
	{
		id: 'fashion_confidence',
		type: 'slider',
		category: 'style',
		text: 'How confident are you in your fashion choices?',
		min: 0,
		max: 1,
		step: 0.1,
		traitInput: 'fashionConfidence'
	},

	{
		id: 'music_taste',
		type: 'multiple_choice',
		category: 'behavioral',
		text: 'What is your primary music taste?',
		options: ['Hyperpop', 'Metal', 'K-pop', 'Indie', 'Rap', 'Electronic'],
		traitInput: 'music'
	},
	{
		id: 'is_tiktok_creator',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Are you active on TikTok as a creator?',
		traitInput: 'digitalPresence.tiktok_creator'
	},
	{
		id: 'is_instagram_aesthetic',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Do you maintain an aesthetic-focused Instagram account?',
		traitInput: 'digitalPresence.instagram_aesthetic'
	},

	{
		id: 'plays_sports',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Do you play sports or athletic activities?',
		traitInput: 'hobbies.sports'
	},
	{
		id: 'gym_frequency',
		type: 'slider',
		category: 'behavioral',
		text: 'How often do you go to the gym or exercise?',
		min: 0,
		max: 1,
		step: 0.1,
		traitInput: 'gymFrequency'
	},
	{
		id: 'social_media_usage',
		type: 'slider',
		category: 'behavioral',
		text: 'How much time do you spend on social media?',
		min: 0,
		max: 1,
		step: 0.1,
		traitInput: 'socialMediaUsage'
	},
	{
		id: 'reads_books',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Do you read books regularly?',
		traitInput: 'hobbies.reading'
	},
	{
		id: 'does_art',
		type: 'yes_no',
		category: 'behavioral',
		text: 'Do you create art or engage in creative hobbies?',
		traitInput: 'hobbies.art'
	},
	{
		id: 'gaming_frequency',
		type: 'slider',
		category: 'behavioral',
		text: 'How often do you play video games?',
		min: 0,
		max: 1,
		step: 0.1,
		traitInput: 'gaming_frequency'
	}
];

export const TRAIT_DEFINITIONS: Record<string, TraitDefinition> = {
	'hair.style': {
		id: 'hair.style',
		description: 'Hair style preference',
		category: 'physical',
		type: 'categorical',
		options: ['wolf_cut', 'curtain_bangs', 'buzz_cut', 'mullet', 'beach_waves', 'natural']
	},
	'hair.color': {
		id: 'hair.color',
		description: 'Hair color',
		category: 'physical',
		type: 'categorical',
		options: ['natural', 'dyed_bright', 'dyed_natural', 'bleached', 'dark']
	},
	'hair.length': {
		id: 'hair.length',
		description: 'Hair length',
		category: 'physical',
		type: 'categorical',
		options: ['short', 'medium', 'long']
	},
	'features.glasses': {
		id: 'features.glasses',
		description: 'Wears glasses',
		category: 'physical',
		type: 'boolean'
	},
	'features.freckles': {
		id: 'features.freckles',
		description: 'Has freckles',
		category: 'physical',
		type: 'boolean',
		sensitive: true
	},
	'features.stretchMarks': {
		id: 'features.stretchMarks',
		description: 'Has stretch marks',
		category: 'physical',
		type: 'boolean',
		sensitive: true
	},
	'features.crookedTeeth': {
		id: 'features.crookedTeeth',
		description: 'Has crooked teeth',
		category: 'physical',
		type: 'boolean',
		sensitive: true
	},
	'features.piercings': {
		id: 'features.piercings',
		description: 'Has piercings',
		category: 'physical',
		type: 'boolean'
	},
	'features.tattoos': {
		id: 'features.tattoos',
		description: 'Has tattoos',
		category: 'physical',
		type: 'boolean'
	},
	'skin.tone': {
		id: 'skin.tone',
		description: 'Skin tone',
		category: 'physical',
		type: 'categorical',
		options: ['pale', 'tanned', 'dark', 'medium']
	},
	'skin.clarity': {
		id: 'skin.clarity',
		description: 'Skin clarity',
		category: 'physical',
		type: 'categorical',
		options: ['clear', 'some_acne', 'acne_prone', 'scars'],
		sensitive: true
	},
	'bodyType': {
		id: 'bodyType',
		description: 'Body type',
		category: 'physical',
		type: 'categorical',
		options: ['athletic', 'slim', 'curvy', 'muscular', 'soft'],
		sensitive: true
	},

	'fashion': {
		id: 'fashion',
		description: 'Fashion style',
		category: 'style',
		type: 'categorical',
		options: ['thriftcore', 'streetwear', 'vintage', 'minimalist', 'goth', 'preppy', 'athletic']
	},
	'grooming': {
		id: 'grooming',
		description: 'Makeup preference',
		category: 'style',
		type: 'categorical',
		options: ['no_makeup', 'natural', 'moderate', 'heavy_makeup']
	},
	'accessories.scrunchies': {
		id: 'accessories.scrunchies',
		description: 'Owns scrunchies',
		category: 'style',
		type: 'boolean'
	},
	'fashionConfidence': {
		id: 'fashionConfidence',
		description: 'Fashion confidence',
		category: 'style',
		type: 'numeric',
		min: 0,
		max: 1
	},

	'music': {
		id: 'music',
		description: 'Music taste',
		category: 'behavioral',
		type: 'categorical',
		options: ['hyperpop', 'metal', 'k_pop', 'indie', 'rap', 'electronic']
	},
	'digitalPresence.tiktok_creator': {
		id: 'digitalPresence.tiktok_creator',
		description: 'Is TikTok creator',
		category: 'behavioral',
		type: 'boolean'
	},
	'digitalPresence.instagram_aesthetic': {
		id: 'digitalPresence.instagram_aesthetic',
		description: 'Has aesthetic Instagram',
		category: 'behavioral',
		type: 'boolean'
	},
	'digitalPresence.minimal': {
		id: 'digitalPresence.minimal',
		description: 'Minimal digital presence',
		category: 'behavioral',
		type: 'boolean'
	},
	'digitalPresence.gaming_streams': {
		id: 'digitalPresence.gaming_streams',
		description: 'Creates gaming streams',
		category: 'behavioral',
		type: 'boolean'
	},
	'gymFrequency': {
		id: 'gymFrequency',
		description: 'Gym frequency',
		category: 'behavioral',
		type: 'numeric',
		min: 0,
		max: 1
	},
	'socialMediaUsage': {
		id: 'socialMediaUsage',
		description: 'Social media usage',
		category: 'behavioral',
		type: 'numeric',
		min: 0,
		max: 1
	},



	'hobbies.reading': {
		id: 'hobbies.reading',
		description: 'Reading hobby',
		category: 'behavioral',
		type: 'boolean'
	},
	'hobbies.art': {
		id: 'hobbies.art',
		description: 'Art hobby',
		category: 'behavioral',
		type: 'boolean'
	},
	'hobbies.sports': {
		id: 'hobbies.sports',
		description: 'Sports hobby',
		category: 'behavioral',
		type: 'boolean'
	},
	'hobbies.gaming': {
		id: 'hobbies.gaming',
		description: 'Gaming hobby',
		category: 'behavioral',
		type: 'boolean'
	},
	'hobbies.gym': {
		id: 'hobbies.gym',
		description: 'Gym hobby',
		category: 'behavioral',
		type: 'boolean'
	},
} as const;
