import { assertEquals } from "@std/assert";
import { QuestionnaireProcessor } from "../src/utils/QuestionnaireProcessor.ts";

Deno.test("Digital Presence Logic - Instagram Aesthetic", () => {
	const responses = {
		hair_style: "Natural",
		hair_color: "Natural",
		body_type: "Slim",
		fashion_style: "Minimalist",
		music_taste: "Indie",
		is_tiktok_creator: false,
		is_instagram_aesthetic: true
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);
	assertEquals(userTraits.digitalPresence.instagram_aesthetic, true);
});

Deno.test("Digital Presence Logic - Gaming Streams", () => {
	const responses = {
		hair_style: "Natural",
		hair_color: "Natural",
		body_type: "Slim",
		fashion_style: "Minimalist",
		music_taste: "Indie",
		is_tiktok_creator: false,
		is_instagram_aesthetic: false,
		gaming_frequency: 0.8
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);

	assertEquals(userTraits.digitalPresence.gaming_streams, true);
});

Deno.test("Digital Presence Logic - Minimal", () => {
	const responses = {
		hair_style: "Natural",
		hair_color: "Natural",
		body_type: "Slim",
		fashion_style: "Minimalist",
		music_taste: "Indie",
		is_tiktok_creator: false,
		is_instagram_aesthetic: false,
		gaming_frequency: 0.3
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);
	assertEquals(userTraits.digitalPresence.minimal, true);
});

Deno.test("Digital Presence Logic - Priority Order", () => {
	const responses = {
		hair_style: "Natural",
		hair_color: "Natural",
		body_type: "Slim",
		fashion_style: "Minimalist",
		music_taste: "Indie",
		is_tiktok_creator: true,
		is_instagram_aesthetic: true,
		gaming_frequency: 0.9
	};

	const userTraits = QuestionnaireProcessor.convertToUserTraits(responses);
	assertEquals(userTraits.digitalPresence.tiktok_creator, true);
});
