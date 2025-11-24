import { UserTraits } from './user.ts';
import { FeedbackData } from './feedback.ts';

export interface JournalEntry {
	id: string;
	timestamp: string;
	traits: UserTraits;
	contributionLevel: 'full' | 'private';
	hiddenTraits: string[];
	selectedSubcultures: string[];
	feedback?: FeedbackData;
	metadata: {
		ipHash?: string;
		userAgent?: string;
		entryHash: string;
		version: string;
		scores?: Record<string, unknown>;
		responses?: Record<string, unknown>;
	};
	deleted?: boolean;
	deletedAt?: string;
}

export interface JournalStats {
	totalEntries: number;
	publicEntries: number;
	privateEntries: number;
	averageCompletionTime: number;
	traitCoverage: Record<string, number>;
}
