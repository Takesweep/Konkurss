export interface BaseTraitDefinition {
	id: string;
	description: string;
	category: 'physical' | 'style' | 'behavioral';
	sensitive?: boolean;
}

export interface QuestionDefinition {
	id: string;
	type: 'multiple_choice' | 'yes_no' | 'slider' | 'text';
	options?: string[];
	min?: number;
	max?: number;
	step?: number;
}

export interface BooleanTraitDefinition extends BaseTraitDefinition {
	type: 'boolean';
}

export interface NumericTraitDefinition extends BaseTraitDefinition {
	type: 'numeric';
	min?: number;
	max?: number;
}

export interface CategoricalTraitDefinition extends BaseTraitDefinition {
	type: 'categorical';
	options: string[];
}

export interface ArrayTraitDefinition extends BaseTraitDefinition {
	type: 'array';
	options: string[];
}

export type TraitDefinition = BooleanTraitDefinition | NumericTraitDefinition | CategoricalTraitDefinition | ArrayTraitDefinition;

export function isBooleanTrait(trait: TraitDefinition): trait is BooleanTraitDefinition {
	return trait.type === 'boolean';
}

export function isNumericTrait(trait: TraitDefinition): trait is NumericTraitDefinition {
	return trait.type === 'numeric';
}

export function isCategoricalTrait(trait: TraitDefinition): trait is CategoricalTraitDefinition {
	return trait.type === 'categorical';
}

export function isArrayTrait(trait: TraitDefinition): trait is ArrayTraitDefinition {
	return trait.type === 'array';
}
