import { QuestionnaireResponse, Question } from './questionnaire.ts';
import { SubcultureScore, Subculture } from './subculture.ts';
import { UserTraits } from "./user.ts";
export interface QuestionnaireSubmissionRequest {
	responses: QuestionnaireResponse;
	contributionLevel: 'full' | 'private';
	hiddenTraits: string[];
	selectedSubcultures: string[];
}

export interface QuestionnaireSubmissionResponse {
	success: boolean;
	data: {
		results: AnalysisResults;
		entryId: string;
		userTraits?: UserTraits;
		contributionLevel?: 'full' | 'private';
	};
	error?: string;
}

export interface AnalysisResults {
	topMatches: SubcultureScore[];
	scores: SubcultureScore[] | Record<string, SubcultureScore>;
	traitAnalysis?: Record<string, TraitAnalysis>;
}

export interface TraitAnalysis {
	matches: Array<{ trait: string; weight: number; userValue: number }>;
	conflicts: Array<{ trait: string; weight: number; userValue: number }>;
}

export interface QuestionsResponse {
	success: boolean;
	data: {
		questions: Question[];
	};
	error?: string;
}

export interface SubculturesResponse {
	success: boolean;
	data: {
		subcultures: Record<string, Subculture>;
	};
	error?: string;
}

export interface ApiResponse<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
}
