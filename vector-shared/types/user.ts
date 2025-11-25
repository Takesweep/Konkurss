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
		piercings: boolean;
		tattoos: boolean;
	};
	skin: {
		tone: 'pale' | 'tanned' | 'dark' | 'medium';
		clarity: 'clear' | 'some_acne' | 'acne_prone' | 'scars';
	};

	fashion: 'thriftcore' | 'streetwear' | 'vintage' | 'minimalist' | 'goth' | 'preppy' | 'athletic';
	accessories: {
		scrunchies: boolean;
	};
	grooming: 'natural' | 'moderate' | 'heavy_makeup' | 'no_makeup';

	music: 'hyperpop' | 'metal' | 'k_pop' | 'indie' | 'rap' | 'electronic';
	hobbies: {
		reading: boolean;
		gaming: boolean;
		gym: boolean;
		art: boolean;
		sports: boolean;
	};
	digitalPresence: {
		tiktok_creator: boolean;
		instagram_aesthetic: boolean;
		gaming_streams: boolean;
		minimal: boolean;
	};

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
