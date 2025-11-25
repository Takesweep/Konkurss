import { UserTraits, Subculture, SubcultureScore, QuestionnaireResponse } from "@vector-shared/types";
import { INITIAL_SUBCULTURES } from '../config/subcultures.ts';
import { QUESTIONS, Question } from '../data/questions.ts';

export class ScoreCalculator {
	private subcultures: Map<string, Subculture> = new Map();

	constructor() {
		INITIAL_SUBCULTURES.forEach(sub => this.subcultures.set(sub.id, sub));
	}

	calculateScores(responses: QuestionnaireResponse | UserTraits): SubcultureScore[] {
		const scores = new Map<string, number>();
		const maxPossibleScores = new Map<string, number>();

		// Initialize scores
		this.subcultures.forEach(sub => {
			scores.set(sub.id, 0);
			maxPossibleScores.set(sub.id, 0);
		});

		// Calculate scores and max possible scores
		QUESTIONS.forEach(question => {
			const responseValue = responses[question.id];

			// Calculate Max Possible Scores
			if (question.type === 'single') {
				// For single choice, add the max weight available for this subculture among options
				this.subcultures.forEach(sub => {
					let maxWeight = 0;
					question.options?.forEach(option => {
						const w = option.weights?.[sub.id as keyof typeof option.weights] || 0;
						if (w > maxWeight) maxWeight = w;
					});
					maxPossibleScores.set(sub.id, (maxPossibleScores.get(sub.id) || 0) + maxWeight);
				});
			} else if (question.type === 'multiple') {
				// For multiple choice, add all positive weights (assuming user could pick all good ones)
				// Or maybe just the max? Let's assume additive for now.
				this.subcultures.forEach(sub => {
					question.options?.forEach(option => {
						const w = option.weights?.[sub.id as keyof typeof option.weights] || 0;
						if (w > 0) {
							maxPossibleScores.set(sub.id, (maxPossibleScores.get(sub.id) || 0) + w);
						}
					});
				});
			} else if (question.type === 'slider') {
				this.subcultures.forEach(sub => {
					const w = question.weights?.[sub.id as keyof typeof question.weights] || 0;
					if (w > 0) {
						maxPossibleScores.set(sub.id, (maxPossibleScores.get(sub.id) || 0) + w);
					}
				});
			}

			// Calculate Actual Scores
			if (responseValue === undefined || responseValue === null) return;

			if (question.type === 'single' || question.type === 'multiple') {
				const selectedValues = Array.isArray(responseValue) ? responseValue : [responseValue];

				question.options?.forEach(option => {
					if (selectedValues.includes(option.value)) {
						Object.entries(option.weights || {}).forEach(([subId, weight]) => {
							if (scores.has(subId)) {
								scores.set(subId, (scores.get(subId) || 0) + weight);
							}
						});
					}
				});
			} else if (question.type === 'slider') {
				const value = Number(responseValue);
				const max = question.max || 100;
				const ratio = value / max;

				Object.entries(question.weights || {}).forEach(([subId, weight]) => {
					if (scores.has(subId)) {
						scores.set(subId, (scores.get(subId) || 0) + (weight * ratio));
					}
				});
			}
		});

		// Convert to SubcultureScore array
		const results: SubcultureScore[] = [];
		this.subcultures.forEach(sub => {
			const rawScore = scores.get(sub.id) || 0;
			const maxScore = maxPossibleScores.get(sub.id) || 1; // Avoid division by zero
			
			// Normalize to 0-100
			// If rawScore is negative, it stays negative or 0? Let's allow negative for "anti-match" but clamp at 0 for display usually.
			// But similarity implies 0-1 or 0-100.
			// Let's map: 0 to maxScore -> 0 to 100.
			// Negative scores -> 0.
			
			let percentage = (rawScore / maxScore) * 100;
			if (percentage < 0) percentage = 0;
			if (percentage > 100) percentage = 100;

			results.push({
				subcultureId: sub.id,
				subcultureName: sub.name,
				similarity: percentage,
				confidenceAdjusted: percentage, // Simplified
				confidence: sub.confidence * 100,
				marginOfError: 0,
				weights: sub.weights
			});
		});

		return results.sort((a, b) => b.similarity - a.similarity);
	}

	getTopMatches(scores: SubcultureScore[], count: number = 3): SubcultureScore[] {
		return scores.slice(0, count);
	}

	getSubculture(subcultureId: string): Subculture | undefined {
		return this.subcultures.get(subcultureId);
	}

	getAllSubcultures(): Subculture[] {
		return Array.from(this.subcultures.values());
	}

	generateTraitAnalysis(responses: QuestionnaireResponse | UserTraits, subculture: Subculture): {
		matches: Array<{ trait: string; weight: number; userValue: number }>;
		conflicts: Array<{ trait: string; weight: number; userValue: number }>;
	} {
		const matches: Array<{ trait: string; weight: number; userValue: number }> = [];
		const conflicts: Array<{ trait: string; weight: number; userValue: number }> = [];

		QUESTIONS.forEach(question => {
			const responseValue = responses[question.id];
			if (responseValue === undefined || responseValue === null) return;

			if (question.type === 'single' || question.type === 'multiple') {
				const selectedValues = Array.isArray(responseValue) ? responseValue : [responseValue];
				question.options?.forEach(option => {
					if (selectedValues.includes(option.value)) {
						const weight = option.weights?.[subculture.id as keyof typeof option.weights] || 0;
						if (weight > 0) {
							matches.push({ trait: option.label, weight, userValue: 1 });
						} else if (weight < 0) {
							conflicts.push({ trait: option.label, weight, userValue: 1 });
						}
					}
				});
			} else if (question.type === 'slider') {
				const value = Number(responseValue);
				const max = question.max || 100;
				const ratio = value / max;
				const weight = question.weights?.[subculture.id as keyof typeof question.weights] || 0;
				
				if (weight > 0 && ratio > 0.5) {
					matches.push({ trait: question.text, weight: weight * ratio, userValue: ratio });
				} else if (weight < 0 && ratio > 0.5) {
					conflicts.push({ trait: question.text, weight: weight * ratio, userValue: ratio });
				}
			}
		});

		return {
			matches: matches.sort((a, b) => b.weight - a.weight).slice(0, 3),
			conflicts: conflicts.sort((a, b) => a.weight - b.weight).slice(0, 3)
		};
	}
}
