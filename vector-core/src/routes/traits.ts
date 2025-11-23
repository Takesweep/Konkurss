import { Router } from "@oak/oak";

const router = new Router();

router.get("/", (ctx) => {
	ctx.response.body = {
		success: true,
		traits: {
			physical: [
				{
					id: "hair_style",
					description: "Hair style",
					type: "multiple_choice",
					options: ["Wolf cut", "Curtain bangs", "Buzz cut", "Mullet", "Beach waves", "Natural"]
				},
				{
					id: "hair_color",
					description: "Hair color",
					type: "multiple_choice",
					options: ["Natural", "Dyed bright colors", "Dyed natural colors", "Bleached", "Dark"]
				},
				{
					id: "has_glasses",
					description: "Do you wear glasses?",
					type: "yes_no"
				},
				{
					id: "has_freckles",
					description: "Do you have freckles?",
					type: "yes_no",
					sensitive: true
				}
			],
			style: [
				{
					id: "fashion_style",
					description: "Primary fashion style",
					type: "multiple_choice",
					options: ["Thriftcore", "Streetwear", "Vintage", "Minimalist", "Goth", "Preppy", "Athletic"]
				},
				{
					id: "makeup_preference",
					description: "How much makeup do you typically wear?",
					type: "multiple_choice",
					options: ["None", "Natural look", "Moderate", "Heavy"]
				}
			],
			behavioral: [
				{
					id: "music_taste",
					description: "Primary music taste",
					type: "multiple_choice",
					options: ["Hyperpop", "Metal", "K-pop", "Indie", "Rap", "Electronic"]
				},
				{
					id: "is_tiktok_creator",
					description: "Are you active on TikTok as a creator?",
					type: "yes_no"
				}
			]
		}
	};
});

export default router;
