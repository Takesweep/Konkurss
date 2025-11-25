export type {
	Question,
	QuestionnaireResponse,
	ConsentStep,
	ConsentFlow
} from "@vector-shared/types";

import type { ConsentStep } from "@vector-shared/types";
import { QUESTIONS } from "../data/questions.ts";

// Re-export the questions from the data file
export const QUESTIONNAIRE_QUESTIONS = QUESTIONS;

export const CONSENT_STEPS: ConsentStep[] = [
	{
		id: 'data_usage',
		title: 'Data Usage',
		description: 'Your responses help us understand subculture patterns and improve our matching algorithm.',
		type: 'info',
		required: true
	},
	{
		id: 'privacy_level',
		title: 'Privacy Level',
		description: 'Choose how much of your data you want to contribute to our research.',
		type: 'selection',
		required: true
	},
	{
		id: 'sensitive_traits',
		title: 'Sensitive Information',
		description: 'Some questions ask about sensitive traits. You can choose to hide these from public contributions.',
		type: 'confirmation',
		required: false
	},
	{
		id: 'final_consent',
		title: 'Final Consent',
		description: 'By continuing, you agree to our data usage terms and privacy policy.',
		type: 'confirmation',
		required: true
	}
];
