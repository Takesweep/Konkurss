import { UserTraits } from './user.ts';

export interface JournalEntry {
	id: string;
	timestamp: string;
	traits: UserTraits;
	contributionLevel: 'full' | 'private';
	hiddenTraits: string[];
	selectedSubcultures: string[];
	metadata: {
		ipHash?: string;
		userAgent?: string;
		entryHash: string;
		version: string;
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
