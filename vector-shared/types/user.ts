export interface UserTraits {
	hair: {
		style: 'wolf_cut' | 'curtain_bangs' | 'buzz_cut' | 'mullet' | 'beach_waves' | 'natural';
		color: 'natural' | 'dyed_bright' | 'dyed_natural' | 'bleached' | 'dark';
		length: 'short' | 'medium' | 'long';
	};
	bodyType: 'athletic' | 'slim' | 'curvy' | 'muscular' | 'soft';
	features: {
		glasses: boolean;
		freckles: boolean;
		stretchMarks: boolean;
		crookedTeeth: boolean;
		piercings: string[];
		tattoos: boolean;
	};
	skin: {
		tone: 'pale' | 'tanned' | 'dark' | 'medium';
		clarity: 'clear' | 'acne' | 'scars';
	};

	fashion: 'thriftcore' | 'streetwear' | 'vintage' | 'minimalist' | 'goth' | 'preppy' | 'athletic';
	accessories: string[];
	grooming: 'natural' | 'heavy_makeup' | 'no_makeup' | 'styled_hair';

	music: 'hyperpop' | 'metal' | 'k_pop' | 'indie' | 'rap' | 'electronic';
	hobbies: string[];
	digitalPresence: 'tiktok_creator' | 'instagram_aesthetic' | 'gaming_streams' | 'minimal';

	fashionConfidence: number;
	gamingFrequency: number;
	socialMediaUsage: number;
}

export interface ConsentData {
	level: 'full' | 'private';
	understandsDataUsage: boolean;
	allowSensitiveTraits: boolean;
	allowWeightContribution: boolean;
	timestamp: string;
}
