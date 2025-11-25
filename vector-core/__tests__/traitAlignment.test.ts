import { assertEquals, assertExists, assert } from "@std/assert";
import { ScoreCalculator } from "../src/services/ScoreCalculator.ts";
import { QuestionnaireProcessor } from "../src/utils/QuestionnaireProcessor.ts";
import { UserTraits, TraitDefinition } from "@vector-shared/types";
import { TRAIT_MAPPINGS } from "../src/config/subcultures.ts";
import { isBooleanTrait, isNumericTrait, isCategoricalTrait } from "@vector-shared/types";

Deno.test("ScoreCalculator - Trait Mapping Validation", async () => {
	const calculator = new ScoreCalculator();
	await calculator.loadWeights();
	const allSubcultures = calculator.getAllSubcultures();
	const allWeightKeys = new Set<string>();

	for (const subculture of allSubcultures) {
		for (const weightKey of Object.keys(subculture.weights)) {
			allWeightKeys.add(weightKey);
		}
	}

	const missingMappings = Array.from(allWeightKeys).filter(key => !(key in TRAIT_MAPPINGS));
	assertEquals(missingMappings.length, 0, `Missing trait mappings: ${missingMappings.join(', ')}`);
});

Deno.test("ScoreCalculator - Vector Generation Consistency", () => {
	const calculator = new ScoreCalculator();
	const testTraits: UserTraits = {
		hair: {
			style: 'wolf_cut',
			color: 'dyed_bright',
			length: 'medium'
		},
		bodyType: 'athletic',
		features: {
			glasses: false,
			freckles: true,
			stretchMarks: false,
			crookedTeeth: false,
			piercings: true,
			tattoos: false
		},
		skin: {
			tone: 'medium',
			clarity: 'clear'
		},
		fashion: 'goth',
		accessories: { scrunchies: true },
		grooming: 'heavy_makeup',
		music: 'hyperpop',
		hobbies: { gaming: true, art: true, reading: false, sports: false, gym: false },
		digitalPresence: { tiktok_creator: true, instagram_aesthetic: false, gaming_streams: false, minimal: false },
		fashionConfidence: 0.8,
		gamingFrequency: 0.7,
		socialMediaUsage: 0.6
	};

	const vector = calculator.convertTraitsToVector(testTraits);

	assertEquals(vector.length, Object.keys(TRAIT_MAPPINGS).length);
	for (const value of vector) {
		assert(typeof value === 'number', `Vector value ${value} is not a number`);
		assert(value === 0 || value === 1, `Vector value ${value} should be 0 or 1`);
	}
});

Deno.test("ScoreCalculator - Score Calculation", async () => {
	const calculator = new ScoreCalculator();

	const testTraits: UserTraits = {
		hair: {
			style: 'wolf_cut',
			color: 'dyed_bright',
			length: 'medium'
		},
		bodyType: 'athletic',
		features: {
			glasses: false,
			freckles: false,
			stretchMarks: false,
			crookedTeeth: false,
			piercings: true,
			tattoos: false
		},
		skin: {
			tone: 'medium',
			clarity: 'clear'
		},
		fashion: 'goth',
		accessories: { scrunchies: true },
		grooming: 'heavy_makeup',
		music: 'hyperpop',
		hobbies: { gaming: true, art: true, reading: false, sports: false, gym: false },
		digitalPresence: { tiktok_creator: true, instagram_aesthetic: false, gaming_streams: false, minimal: false },
		fashionConfidence: 0.8,
		gamingFrequency: 0.7,
		socialMediaUsage: 0.6
	};

	const scores = await calculator.calculateScores(testTraits);

	assert(scores.length > 0, "Should return at least one score");
	for (let i = 1; i < scores.length; i++) {
		assert(scores[i - 1].confidenceAdjusted >= scores[i].confidenceAdjusted,
			`Scores should be sorted by confidenceAdjusted: ${scores[i - 1].confidenceAdjusted} >= ${scores[i].confidenceAdjusted}`);
	}
	for (const score of scores) {
		assertExists(score.subcultureId);
		assertExists(score.subcultureName);
		assert(typeof score.similarity === 'number');
		assert(typeof score.confidenceAdjusted === 'number');
		assert(typeof score.confidence === 'number');
		assert(typeof score.marginOfError === 'number');
	}
});

Deno.test("QuestionnaireProcessor - Trait Conversion", () => {
	const responses = {
		hair_style: "Wolf cut",
		hair_color: "Dyed bright colors",
		hair_length: "Medium",
		has_glasses: true,
		has_freckles: false,
		body_type: "Athletic",
		fashion_style: "Goth",
		makeup_preference: "Heavy",
		music_taste: "Hyperpop",
		is_tiktok_creator: true,
		reads_books: true,
		does_art: false,
		plays_sports: false,
		gaming_frequency: 0.8,
		social_media_usage: 0.6,
		fashion_confidence: 0.9
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

	assertEquals(userTraits.hair.style, "wolf_cut");
	assertEquals(userTraits.hair.color, "dyed_bright");
	assertEquals(userTraits.hair.length, "medium");
	assertEquals(userTraits.features.glasses, true);
	assertEquals(userTraits.features.freckles, false);
	assertEquals(userTraits.bodyType, "athletic");
	assertEquals(userTraits.fashion, "goth");
	assertEquals(userTraits.grooming, "heavy_makeup");
	assertEquals(userTraits.music, "hyperpop");
	assertEquals(userTraits.digitalPresence.tiktok_creator, true);
	assertEquals(userTraits.hobbies.reading, true);
	assertEquals(userTraits.hobbies.art, false);
	assertEquals(userTraits.gamingFrequency, 0.8);
	assertEquals(userTraits.socialMediaUsage, 0.6);
	assertEquals(userTraits.fashionConfidence, 0.9);
});

Deno.test("QuestionnaireProcessor - Validation", () => {
	const validResponses = {
		hair_style: "Wolf cut",
		hair_color: "Natural",
		body_type: "Athletic",
		fashion_style: "Goth",
		music_taste: "Hyperpop"
	};

	const validResult = QuestionnaireProcessor.validateResponses(validResponses);
	assertEquals(validResult.isValid, true);
	assertEquals(validResult.errors.length, 0);
	const invalidResponses = {
		hair_style: "Wolf cut",
		hair_color: "Natural"
	};

	const invalidResult = QuestionnaireProcessor.validateResponses(invalidResponses);
	assertEquals(invalidResult.isValid, false);
	assert(invalidResult.errors.length > 0);
	assert(invalidResult.errors.some(error => error.includes("body_type")));

	const sliderInvalidResponses = {
		hair_style: "Wolf cut",
		hair_color: "Natural",
		body_type: "Athletic",
		fashion_style: "Goth",
		music_taste: "Hyperpop",
		fashion_confidence: 1.5 // invalid: > 1
	};

	const sliderInvalidResult = QuestionnaireProcessor.validateResponses(sliderInvalidResponses);
	assertEquals(sliderInvalidResult.isValid, false);
	assert(sliderInvalidResult.errors.some(error => error.includes("fashion_confidence")));
});

Deno.test("Trait Mapping - Edge Cases", () => {
	const calculator = new ScoreCalculator();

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

	const vector = calculator.convertTraitsToVector(minimalTraits);
	assertEquals(vector.length, Object.keys(TRAIT_MAPPINGS).length);
	const hobbyTraits: UserTraits = {
		...minimalTraits,
		hobbies: { reading: true, gaming: true, art: true, sports: true, gym: false }
	};

	const hobbyVector = calculator.convertTraitsToVector(hobbyTraits);
	assertEquals(hobbyVector.length, Object.keys(TRAIT_MAPPINGS).length);
});

Deno.test("Grooming Value Consistency", async () => {
	const responses = {
		hair_style: "Natural",
		hair_color: "Natural",
		body_type: "Slim",
		fashion_style: "Minimalist",
		music_taste: "Indie",
		makeup_preference: "Heavy"
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

	assertEquals(userTraits.grooming, "heavy_makeup");
	const calculator = new ScoreCalculator();
	const scores = await calculator.calculateScores(userTraits);
	assert(scores.length > 0, "Should calculate scores with corrected grooming value");
});

Deno.test("Hair Length vs Style Mapping", () => {
	const calculator = new ScoreCalculator();
	const shortHairTraits: UserTraits = {
		hair: { style: 'natural', color: 'natural', length: 'short' },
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

	const vector = calculator.convertTraitsToVector(shortHairTraits);
	const shortHairIndex = Object.keys(TRAIT_MAPPINGS).indexOf('hair.length.short');
	assert(shortHairIndex >= 0, "hair.length.short should be in TRAIT_MAPPINGS");
	assertEquals(vector[shortHairIndex], 1, "hair.length.short should evaluate to 1 for short hair");
});

Deno.test("Type System - Trait Type Guards", () => {
	const booleanTrait = {
		id: 'test.boolean',
		description: 'A boolean trait',
		category: 'physical' as const,
		type: 'boolean' as const
	};

	const numericTrait = {
		id: 'test.numeric',
		description: 'A numeric trait',
		category: 'style' as const,
		type: 'numeric' as const,
		min: 0,
		max: 10
	};

	const categoricalTrait = {
		id: 'test.categorical',
		description: 'A categorical trait',
		category: 'behavioral' as const,
		type: 'categorical' as const,
		options: ['option1', 'option2', 'option3']
	};

	assert(isBooleanTrait(booleanTrait), "Should identify boolean trait");
	assert(isNumericTrait(numericTrait), "Should identify numeric trait");
	assert(isCategoricalTrait(categoricalTrait), "Should identify categorical trait");
	assert(!isBooleanTrait(numericTrait), "Should not identify numeric as boolean");
	assert(!isNumericTrait(categoricalTrait), "Should not identify categorical as numeric");
	assert(!isCategoricalTrait(booleanTrait), "Should not identify boolean as categorical");
});
