export interface Question {
	id: string;
	type: 'slider' | 'yes_no' | 'multiple_choice' | 'text';
	category: 'physical' | 'style' | 'behavioral';
	text: string;
	sensitive?: boolean;
	options?: string[];
	min?: number;
	max?: number;
	step?: number;
	traitMapping?: string;
}

export interface QuestionnaireResponse {
	[questionId: string]: string | number | boolean | string[];
}

export interface ConsentStep {
	id: string;
	title: string;
	description: string;
	type: 'info' | 'confirmation' | 'selection';
	required: boolean;
}

export interface ConsentFlow {
	currentStep: number;
	steps: ConsentStep[];
	completed: boolean;
}
