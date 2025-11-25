export class TraitValidationError extends Error {
	constructor(message: string, public readonly details?: Record<string, unknown>) {
		super(message);
		this.name = 'TraitValidationError';
	}
}

export class TraitMappingError extends Error {
	constructor(message: string, public readonly mapping?: string) {
		super(message);
		this.name = 'TraitMappingError';
	}
}

export class ScoreCalculationError extends Error {
	constructor(message: string, public readonly subcultureId?: string) {
		super(message);
		this.name = 'ScoreCalculationError';
	}
}

export class DataLoadError extends Error {
	constructor(message: string, public readonly path?: string) {
		super(message);
		this.name = 'DataLoadError';
	}
}

export function handleTraitError(error: unknown, context: string): number {
	if (error instanceof Error) {
		console.error(`[${context}] ${error.name}: ${error.message}`, error);
	} else {
		console.error(`[${context}] Unexpected error:`, error);
	}
	return 0;
}

export function logError(error: unknown, context: string): void {
	if (error instanceof Error) {
		console.error(`[${context}] ${error.name}: ${error.message}`);
		if (error.stack) {
			console.debug(`[${context}] Stack trace:`, error.stack);
		}
	} else {
		console.error(`[${context}] Unexpected error:`, error);
	}
}
