import { FeedbackData, FeedbackStats, SubcultureFeedback } from "@vector-shared/types";
import { JournalManager } from "./JournalManager.ts";

export class FeedbackManager {
	private journalManager: JournalManager;

	constructor() {
		this.journalManager = new JournalManager();
	}

	async submitFeedback(entryId: string, feedback: FeedbackData) {
		try {
			if (!this.validateFeedback(feedback)) {
				throw new Error('Invalid feedback data');
			}
			const originalEntry = await this.journalManager.getEntry(entryId);
			if (!originalEntry) {
				throw new Error('Entry not found');
			}

			if (originalEntry.contributionLevel === 'private') {
				const customError = new Error('Cannot submit feedback for private entries');
				Object.defineProperty(customError, 'info', {
					value: { type: 'private_entry' },
					enumerable: true
				}); // TODO: use this across the codebase
				throw customError;
			}

			const success = await this.journalManager.addFeedbackToEntry(entryId, feedback);

			if (success) {
				console.log(`Feedback submitted for entry ${entryId}`);
				return true;
			}

			return false;
		} catch (error) {
			console.error('Error submitting feedback:', error);
			throw error;
		}
	}

	async getFeedbackStats() {
		try {
			const entries = await this.journalManager.getPublicEntries();
			const feedbackEntries = entries.filter(entry => entry.feedback);

			const totalFeedback = feedbackEntries.length;
			const subcultureStats: Record<string, {
				count: number;
				averageRating: number;
				realWorldMatchRate: number;
			}> = {};

			let totalAccuracy = 0;
			const recentFeedback: FeedbackData[] = [];

			feedbackEntries.forEach(entry => {
				if (entry.feedback) {
					const feedback = entry.feedback;
					totalAccuracy += feedback.overallAccuracy;

					if (recentFeedback.length < 10) {
						recentFeedback.push(feedback);
					}

					feedback.subcultures.forEach((subFeedback: SubcultureFeedback) => {
						if (!subcultureStats[subFeedback.subcultureId]) {
							subcultureStats[subFeedback.subcultureId] = {
								count: 0,
								averageRating: 0,
								realWorldMatchRate: 0
							};
						}

						const stats = subcultureStats[subFeedback.subcultureId];
						stats.count++;
						stats.averageRating += subFeedback.accuracyRating;
						if (subFeedback.isRealWorldMatch) {
							stats.realWorldMatchRate++;
						}
					});
				}
			});

			Object.keys(subcultureStats).forEach(subcultureId => {
				const stats = subcultureStats[subcultureId];
				stats.averageRating = stats.averageRating / stats.count;
				stats.realWorldMatchRate = stats.realWorldMatchRate / stats.count;
			});

			const averageAccuracy = totalFeedback > 0 ? totalAccuracy / totalFeedback : 0;

			return {
				totalFeedback,
				averageAccuracy,
				subcultureStats,
				recentFeedback
			} as FeedbackStats;
		} catch (error) {
			console.error('Error getting feedback stats:', error);
			throw error;
		}
	}

	async getFeedbackForSubculture(subcultureId: string) {
		try {
			const entries = await this.journalManager.getPublicEntries();
			const feedbackEntries = entries.filter(entry => entry.feedback);

			const subcultureFeedback: SubcultureFeedback[] = [];

			feedbackEntries.forEach(entry => {
				if (entry.feedback) {
					const subFeedback = entry.feedback.subcultures.find(
						(sub: SubcultureFeedback) => sub.subcultureId === subcultureId
					);
					if (subFeedback) {
						subcultureFeedback.push(subFeedback);
					}
				}
			});

			return subcultureFeedback;
		} catch (error) {
			console.error('Error getting feedback for subculture:', error);
			throw error;
		}
	}

	private validateFeedback(feedback: FeedbackData) {
		if (!feedback.entryId || !feedback.timestamp || !feedback.subcultures) {
			return false;
		}
		if (feedback.overallAccuracy < 1 || feedback.overallAccuracy > 5) {
			return false;
		}
		for (const subFeedback of feedback.subcultures) {
			if (!subFeedback.subcultureId ||
				subFeedback.accuracyRating < 1 ||
				subFeedback.accuracyRating > 5) {
				return false;
			}
		}

		return true;
	}
}
