import { assertEquals, assert } from "https://deno.land/std@0.208.0/assert/mod.ts";
import { QuestionnaireProcessor } from "../src/utils/QuestionnaireProcessor.ts";

Deno.test("QuestionnaireProcessor - convertToUserTraits", () => {
	const responses = {
		hair_style: "Wolf cut",
		hair_color: "Dyed bright colors",
		hair_length: "Medium",
		has_glasses: true,
		has_freckles: false,
		body_type: "Athletic",
		fashion_style: "Goth",
		music_taste: "Hyperpop"
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

	assertEquals(userTraits.hair.style, "wolf_cut");
	assertEquals(userTraits.hair.color, "dyed_bright");
	assertEquals(userTraits.hair.length, "medium");
	assertEquals(userTraits.features.glasses, true);
	assertEquals(userTraits.features.freckles, false);
	assertEquals(userTraits.bodyType, "athletic");
	assertEquals(userTraits.fashion, "goth");
	assertEquals(userTraits.music, "hyperpop");
});

Deno.test("QuestionnaireProcessor - validateResponses valid", () => {
	const responses = {
		hair_style: "Wolf cut",
		hair_color: "Dyed bright colors",
		body_type: "Athletic",
		fashion_style: "Goth",
		music_taste: "Hyperpop"
	};

	const validation = QuestionnaireProcessor.validateResponses(responses);

	assertEquals(validation.isValid, true);
	assertEquals(validation.errors.length, 0);
});

Deno.test("QuestionnaireProcessor - validateResponses missing required", () => {
	const responses = {
		hair_style: "Wolf cut",
		hair_color: "Dyed bright colors"
	};

	const validation = QuestionnaireProcessor.validateResponses(responses);

	assertEquals(validation.isValid, false);
	assert(validation.errors.length > 0);
	assert(validation.errors.some(error => error.includes("body_type")));
});

Deno.test("QuestionnaireProcessor - getYesNoValue", () => {
	const responses = {
		has_glasses: true,
		has_freckles: false,
		has_tattoos: "yes",
		has_piercings: "no"
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

	assertEquals(userTraits.features.glasses, true);
	assertEquals(userTraits.features.freckles, false);
	assertEquals(userTraits.features.tattoos, true);
});

Deno.test("QuestionnaireProcessor - getMultipleChoiceValue", () => {
	const responses = {
		fashion_style: "Vintage",
		music_taste: ["Metal", "Rock"],
		digital_presence: "TikTok creator"
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

	assertEquals(userTraits.fashion, "vintage");
	assertEquals(userTraits.music, "metal");
	assertEquals(userTraits.digitalPresence, "tiktok_creator");
});

Deno.test("QuestionnaireProcessor - default values", () => {
	const responses = {};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

	assertEquals(userTraits.hair.style, "natural");
	assertEquals(userTraits.hair.color, "natural");
	assertEquals(userTraits.hair.length, "medium");
	assertEquals(userTraits.bodyType, "slim");
	assertEquals(userTraits.fashion, "minimalist");
	assertEquals(userTraits.music, "indie");
	assertEquals(userTraits.digitalPresence, "minimal");
});
