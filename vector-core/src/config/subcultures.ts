import { Subculture } from '../types/subculture.ts';

export const INITIAL_SUBCULTURES: Subculture[] = [
	{
		id: 'egirl_eboy',
		name: 'E-girl/boy',
		description: 'Alternative aesthetic with goth/emo influences and online presence',
		weights: {
			'hair.color.dyed_bright': 0.9,
			'hair.style.wolf_cut': 0.8,
			'features.piercings': 0.7,
			'fashion.goth': 0.8,
			'music.hyperpop': 0.6,
			'digitalPresence.tiktok_creator': 0.9,
			'fashion.preppy': -0.8,
			'features.glasses': -0.3,
			'grooming.heavy_makeup': 0.7,
			'fashion.thriftcore': 0.6,
			'music.metal': 0.4,
			'features.tattoos': 0.5
		},
		confidence: 0.7,
		sampleSize: 500
	},
	{
		id: 'vsco',
		name: 'VSCO',
		description: 'Clean aesthetic with minimalist fashion and nature appreciation',
		weights: {
			'accessories.scrunchies': 0.8,
			'fashion.minimalist': 0.9,
			'skin.tone.tanned': 0.7,
			'hair.style.beach_waves': 0.6,
			'digitalPresence.instagram_aesthetic': 0.8,
			'fashion.goth': -0.7,
			'grooming.heavy_makeup': -0.6,
			'fashion.vintage': 0.5,
			'music.indie': 0.4,
			'bodyType.slim': 0.3,
			'hair.color.natural': 0.6,
			'grooming.natural': 0.7
		},
		confidence: 0.6,
		sampleSize: 450
	},
	{
		id: 'cottagecore',
		name: 'Cottagecore',
		description: 'Romantic pastoral aesthetic with vintage and nature elements',
		weights: {
			'fashion.vintage': 0.9,
			'features.freckles': 0.7,
			'hobbies.reading': 0.6,
			'fashion.thriftcore': 0.8,
			'bodyType.soft': 0.5,
			'fashion.athletic': -0.8,
			'music.metal': -0.6,
			'hair.style.natural': 0.7,
			'fashion.minimalist': 0.4,
			'digitalPresence.minimal': 0.5,
			'grooming.natural': 0.6,
			'music.indie': 0.5
		},
		confidence: 0.5,
		sampleSize: 300
	},
	{
		id: 'gymshark',
		name: 'Gymshark',
		description: 'Fitness-focused aesthetic with athletic wear and wellness focus',
		weights: {
			'bodyType.muscular': 0.9,
			'fashion.athletic': 0.8,
			'hobbies.gym': 0.9,
			'bodyType.athletic': 0.8,
			'features.glasses': -0.3,
			'bodyType.soft': -0.6,
			'fashion.goth': -0.7,
			'grooming.no_makeup': 0.4,
			'music.electronic': 0.3,
			'digitalPresence.minimal': 0.2,
			'fashion.streetwear': 0.5,
			'hair.style.short': 0.3
		},
		confidence: 0.8,
		sampleSize: 600
	},
	{
		id: 'alt_scene',
		name: 'Alt/Scene',
		description: 'Rebellious and edgy alternative aesthetic with punk/metal influences',
		weights: {
			'hair.color.dyed_bright': 0.9,
			'fashion.goth': 0.8,
			'grooming.heavy_makeup': 0.7,
			'music.metal': 0.8,
			'features.piercings': 0.8,
			'fashion.preppy': -0.9,
			'hair.style.natural': -0.5,
			'features.tattoos': 0.7,
			'fashion.thriftcore': 0.6,
			'music.hyperpop': 0.4,
			'digitalPresence.tiktok_creator': 0.5,
			'bodyType.slim': 0.3,
			'fashion.vintage': 0.2
		},
		confidence: 0.7,
		sampleSize: 550
	}
];

export const TRAIT_MAPPINGS = {
	'hair.style.wolf_cut': 'hair.style === "wolf_cut"',
	'hair.style.curtain_bangs': 'hair.style === "curtain_bangs"',
	'hair.style.buzz_cut': 'hair.style === "buzz_cut"',
	'hair.style.mullet': 'hair.style === "mullet"',
	'hair.style.beach_waves': 'hair.style === "beach_waves"',
	'hair.style.natural': 'hair.style === "natural"',
	'hair.style.short': 'hair.length === "short"',
	'hair.color.dyed_bright': 'hair.color === "dyed_bright"',
	'hair.color.natural': 'hair.color === "natural"',

	'bodyType.athletic': 'bodyType === "athletic"',
	'bodyType.slim': 'bodyType === "slim"',
	'bodyType.curvy': 'bodyType === "curvy"',
	'bodyType.muscular': 'bodyType === "muscular"',
	'bodyType.soft': 'bodyType === "soft"',

	'features.glasses': 'features.glasses',
	'features.freckles': 'features.freckles',
	'features.stretchMarks': 'features.stretchMarks',
	'features.crookedTeeth': 'features.crookedTeeth',
	'features.piercings': 'features.piercings.length > 0',
	'features.tattoos': 'features.tattoos',

	'skin.tone.pale': 'skin.tone === "pale"',
	'skin.tone.tanned': 'skin.tone === "tanned"',
	'skin.tone.dark': 'skin.tone === "dark"',
	'skin.tone.medium': 'skin.tone === "medium"',
	'skin.clarity.clear': 'skin.clarity === "clear"',
	'skin.clarity.acne': 'skin.clarity === "acne"',

	'fashion.thriftcore': 'fashion === "thriftcore"',
	'fashion.streetwear': 'fashion === "streetwear"',
	'fashion.vintage': 'fashion === "vintage"',
	'fashion.minimalist': 'fashion === "minimalist"',
	'fashion.goth': 'fashion === "goth"',
	'fashion.preppy': 'fashion === "preppy"',
	'fashion.athletic': 'fashion === "athletic"',

	'grooming.natural': 'grooming === "natural"',
	'grooming.heavy_makeup': 'grooming === "heavy"',
	'grooming.no_makeup': 'grooming === "no_makeup"',
	'grooming.styled_hair': 'grooming === "styled_hair"',

	'music.hyperpop': 'music === "hyperpop"',
	'music.metal': 'music === "metal"',
	'music.k_pop': 'music === "k_pop"',
	'music.indie': 'music === "indie"',
	'music.rap': 'music === "rap"',
	'music.electronic': 'music === "electronic"',

	'digitalPresence.tiktok_creator': 'digitalPresence === "tiktok_creator"',
	'digitalPresence.instagram_aesthetic': 'digitalPresence === "instagram_aesthetic"',
	'digitalPresence.gaming_streams': 'digitalPresence === "gaming_streams"',
	'digitalPresence.minimal': 'digitalPresence === "minimal"',

	'accessories.scrunchies': 'accessories.includes("scrunchies")',

	'hobbies.reading': 'hobbies.includes("reading")',
	'hobbies.gym': 'hobbies.includes("gym")',
	'hobbies.gaming': 'hobbies.includes("gaming")'
};
