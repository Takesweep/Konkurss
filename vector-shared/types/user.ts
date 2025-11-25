export interface UserTraits {
	[key: string]: any;
}

export interface ConsentData {
	level: 'full' | 'private';
	understandsDataUsage: boolean;
	allowSensitiveTraits: boolean;
	allowWeightContribution: boolean;
	timestamp: string;
}
