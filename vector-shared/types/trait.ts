export interface TraitDefinition {
	id: string;
	description: string;
	category: 'physical' | 'style' | 'behavioral';
	type: 'boolean' | 'numeric' | 'categorical';
	min?: number;
	max?: number;
	options?: string[];
	sensitive?: boolean;
}
