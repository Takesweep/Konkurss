import { FeedbackData, JournalEntry, JournalStats, UserTraits } from "@vector-shared/types";

export class JournalManager {
	private journalPath = './data/journal.jsonl';

	async createEntry(
		traits: UserTraits,
		contributionLevel: 'full' | 'private',
		hiddenTraits: string[] = [],
		selectedSubcultures: string[] = [],
		metadata: Record<string, unknown> = {}
	): Promise<string> {
		const entryId = crypto.randomUUID();
		const timestamp = new Date().toISOString();

		const journalEntry: JournalEntry = {
			id: entryId,
			timestamp,
			traits,
			contributionLevel,
			hiddenTraits,
			selectedSubcultures,
			metadata: {
				...metadata,
				entryHash: await this.calculateEntryHash(traits, contributionLevel),
				version: '1.0.0'
			}
		};

		await this.appendToJournal(journalEntry);
		return entryId;
	}

	private async appendToJournal(entry: JournalEntry): Promise<void> {
		try {
			await Deno.mkdir('./data', { recursive: true });

			const line = JSON.stringify(entry) + '\n';
			await Deno.writeTextFile(this.journalPath, line, { append: true });
		} catch (error) {
			console.error('Error appending to journal:', error);
			throw error;
		}
	}

	async getEntry(entryId: string): Promise<JournalEntry | null> {
		try {
			const data = await Deno.readTextFile(this.journalPath);
			const lines = data.trim().split('\n');

			for (const line of lines) {
				try {
					const entry = JSON.parse(line) as JournalEntry;
					if (entry.id === entryId && !entry.deleted) {
						return entry;
					}
				} catch (_e) {
					console.error('Error parsing journal entry');
				}
			}

			return null;
		} catch (error) {
			console.error('Error reading journal:', error);
			return null;
		}
	}

	async getPublicEntries(limit?: number): Promise<JournalEntry[]> {
		const entries: JournalEntry[] = [];

		try {
			const data = await Deno.readTextFile(this.journalPath);
			const lines = data.trim().split('\n');

			for (const line of lines) {
				try {
					const entry = JSON.parse(line) as JournalEntry;
					if (entry.contributionLevel === 'full' && !entry.deleted && (!entry.hiddenTraits || entry.hiddenTraits.length === 0)) {
						entries.push(entry);
					}
				} catch (_e) {
					console.error('Error parsing journal entry');
				}
			}
		} catch (error) {
			console.error('Error reading journal:', error);
		}

		entries.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
		return limit ? entries.slice(0, limit) : entries;
	}

	async softDeleteEntry(entryId: string): Promise<boolean> {
		try {
			const data = await Deno.readTextFile(this.journalPath);
			const lines = data.trim().split('\n');
			let found = false;

			const updatedLines = lines.map(line => {
				try {
					const entry = JSON.parse(line) as JournalEntry;
					if (entry.id === entryId && !entry.deleted) {
						found = true;
						return JSON.stringify({
							...entry,
							deleted: true,
							deletedAt: new Date().toISOString()
						});
					}
					return line;
				} catch (_e) {
					return line;
				}
			});

			if (found) {
				await Deno.writeTextFile(this.journalPath, updatedLines.join('\n') + '\n');
				return true;
			}

			return false;
		} catch (error) {
			console.error('Error soft deleting entry:', error);
			return false;
		}
	}

	async getJournalStats(): Promise<JournalStats> {
		const entries: JournalEntry[] = [];

		try {
			const data = await Deno.readTextFile(this.journalPath);
			const lines = data.trim().split('\n');

			for (const line of lines) {
				try {
					const entry = JSON.parse(line) as JournalEntry;
					if (!entry.deleted) {
						entries.push(entry);
					}
				} catch (_e) {
					console.error('Error parsing journal entry');
				}
			}
		} catch (error) {
			console.error('Error reading journal:', error);
		}

		const totalEntries = entries.length;
		const publicEntries = entries.filter(e => e.contributionLevel === 'full').length;
		const privateEntries = entries.filter(e => e.contributionLevel === 'private').length;

		const traitCoverage: Record<string, number> = {};
		const allTraits = new Set<string>();

		entries.forEach(entry => {
			if (entry.contributionLevel === 'full') {
				Object.keys(entry.traits).forEach(trait => {
					allTraits.add(trait);
				});
			}
		});

		allTraits.forEach(trait => {
			const count = entries.filter(e =>
				e.contributionLevel === 'full' &&
				!e.hiddenTraits.includes(trait) &&
				trait in e.traits
			).length;
			traitCoverage[trait] = count;
		});

		return {
			totalEntries,
			publicEntries,
			privateEntries,
			averageCompletionTime: 0, // TODO: implement timing tracking
			traitCoverage
		};
	}

	private async calculateEntryHash(
		traits: UserTraits,
		contributionLevel: string
	): Promise<string> {
		const data = JSON.stringify({ traits, contributionLevel });
		const encoder = new TextEncoder();
		const dataBuffer = encoder.encode(data);
		const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
		const hashArray = Array.from(new Uint8Array(hashBuffer));
		return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
	}

	async updateHiddenTraits(entryId: string, hiddenTraits: string[]): Promise<boolean> {
		try {
			const data = await Deno.readTextFile(this.journalPath);
			const lines = data.trim().split('\n');
			let found = false;

			const updatedLines = lines.map(line => {
				try {
					const entry = JSON.parse(line) as JournalEntry;
					if (entry.id === entryId && !entry.deleted) {
						found = true;
						return JSON.stringify({
							...entry,
							hiddenTraits
						});
					}
					return line;
				} catch (_e) {
					return line;
				}
			});

			if (found) {
				await Deno.writeTextFile(this.journalPath, updatedLines.join('\n') + '\n');
				return true;
			}

			return false;
		} catch (error) {
			console.error('Error updating hidden traits:', error);
			return false;
		}
	}

	async addFeedbackToEntry(entryId: string, feedback: FeedbackData) {
		try {
			const data = await Deno.readTextFile(this.journalPath);
			const lines = data.trim().split('\n');
			let found = false;

			const updatedLines = lines.map(line => {
				try {
					const entry = JSON.parse(line) as JournalEntry;
					if (entry.id === entryId && !entry.deleted) {
						found = true;
						return JSON.stringify({
							...entry,
							feedback
						});
					}
					return line;
				} catch (_e) {
					return line;
				}
			});

			if (found) {
				await Deno.writeTextFile(this.journalPath, updatedLines.join('\n') + '\n');
				return true;
			}

			return false;
		} catch (error) {
			console.error('Error adding feedback to entry:', error);
			return false;
		}
	}
}
