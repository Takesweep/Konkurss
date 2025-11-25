export interface QuestionOption {
	label: string;
	value: string;
	weights?: Record<string, number>;
}

export interface Question {
	id: string;
	text: string;
	type: 'single' | 'multiple' | 'slider' | 'yes_no' | 'multiple_choice';
	category: string;
	options?: QuestionOption[] | string[];
	min?: number;
	max?: number;
	step?: number;
	weights?: Record<string, number>;
	sensitive?: boolean;
	traitMapping?: string;
}

export interface QuestionnaireResponse {
	[questionId: string]: string | number | boolean | string[];
}

export interface ConsentStep {
	id: string;
	title: string;
	description: string;
	type: 'info' | 'selection' | 'confirmation';
	required: boolean;
}

export interface ConsentFlow {
	steps: ConsentStep[];
}
