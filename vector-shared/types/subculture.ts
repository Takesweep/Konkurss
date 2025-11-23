export interface SubcultureWeights {
	[trait: string]: number;
}

export interface Subculture {
	id: string;
	name: string;
	description: string;
	weights: SubcultureWeights;
	confidence: number;
	sampleSize: number;
}

export interface SubcultureScore {
	subcultureId: string;
	subcultureName: string;
	similarity: number;
	confidenceAdjusted: number;
	confidence: number;
	marginOfError: number;
	weights?: SubcultureWeights;
}
