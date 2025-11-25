import { UserTraits, TraitDefinition, isBooleanTrait, isNumericTrait } from "@vector-shared/types";
import { handleTraitError, TraitMappingError } from './errors.ts';

export interface TraitMapping {
	path: string;
	expectedValue?: unknown;
	operation: 'equals' | 'includes' | 'greaterThan' | 'lessThan' | 'exists';
}

export class TraitEvaluator {
	static evaluate(
		traits: UserTraits,
		mapping: string,
		traitDef?: TraitDefinition
	) {
		try {
			if (traitDef) {
				return this.evaluateWithType(traits, mapping, traitDef);
			}
			throw new TraitMappingError(`No trait definition provided for mapping: ${mapping}`);
		} catch (error) {
			return handleTraitError(error, `TraitEvaluator.evaluate(${mapping})`);
		}
	}

	private static evaluateWithType(
		traits: UserTraits,
		mapping: string,
		traitDef: TraitDefinition
	) {
		const { traitPath, expectedValue, operation } = this.parseMappingCondition(mapping);
		const traitValue = this.getNestedValue(traits, traitPath);

		if (operation === 'equals') {
			return String(traitValue) === String(expectedValue) ? 1 : 0;
		}

		if (operation === 'includes') {
			if (Array.isArray(traitValue)) {
				return traitValue.includes(expectedValue as string) ? 1 : 0;
			}
			return 0;
		}

		if (operation === 'exists') {
			if (isBooleanTrait(traitDef)) {
				return (traitValue as boolean) ? 1 : 0;
			}
			return traitValue ? 1 : 0;
		}

		if (isNumericTrait(traitDef)) {
			const numValue = Number(traitValue);
			if (isNaN(numValue)) return 0;
			if (traitDef.min !== undefined && traitDef.max !== undefined) {
				return Math.max(0, Math.min(1, (numValue - traitDef.min) / (traitDef.max - traitDef.min)));
			}
			return Math.max(0, Math.min(1, numValue));
		}

		return traitValue ? 1 : 0;
	}
	/*
	private static evaluateStringMapping(traits: UserTraits, mapping: string) {
		if (mapping.includes(' === ')) {
			const [path, value] = mapping.split(' === ').map(s => s.trim().replace(/['"]/g, ''));
			const traitValue = this.getNestedValue(traits, path);
			return traitValue === value ? 1 : 0;
		}

		if (mapping.includes(' > ')) {
			const [path, _operator, valueStr] = mapping.split(' ');
			const traitValue = this.getNestedValue(traits, path);
			const value = parseFloat(valueStr);
			return (typeof traitValue === 'number' && traitValue > value) ? 1 : 0;
		}

		if (mapping.includes(' < ')) {
			const [path, _operator, valueStr] = mapping.split(' ');
			const traitValue = this.getNestedValue(traits, path);
			const value = parseFloat(valueStr);
			return (typeof traitValue === 'number' && traitValue < value) ? 1 : 0;
		}

		if (mapping.includes('.includes')) {
			const [path, value] = mapping.split('.includes').map(s => s.trim().replace(/[()]/g, ''));
			const traitValue = this.getNestedValue(traits, path);
			return (Array.isArray(traitValue) && traitValue.includes(value)) ? 1 : 0;
		}

		const traitValue = this.getNestedValue(traits, mapping);
		if (typeof traitValue === 'boolean') {
			return traitValue ? 1 : 0;
		}

		return 0;
	}
	*/
	private static getNestedValue(obj: UserTraits, path: string): unknown {
		return path.split('.').reduce((current: unknown, key) => {
			if (current && typeof current === 'object') {
				return (current as Record<string, unknown>)[key];
			}
			return undefined;
		}, obj);
	}

	static parseMapping(mapping: string): TraitMapping {
		if (mapping.includes(' === ')) {
			const [path, expectedValue] = mapping.split(' === ').map(s => s.trim().replace(/['"]/g, ''));
			return { path, expectedValue, operation: 'equals' };
		}

		if (mapping.includes(' > ')) {
			const [path, _operator, expectedValueStr] = mapping.split(' ');
			const expectedValue = parseFloat(expectedValueStr);
			return { path, expectedValue, operation: 'greaterThan' };
		}

		if (mapping.includes(' < ')) {
			const [path, _operator, expectedValueStr] = mapping.split(' ');
			const expectedValue = parseFloat(expectedValueStr);
			return { path, expectedValue, operation: 'lessThan' };
		}

		if (mapping.includes('.includes')) {
			const [path, expectedValue] = mapping.split('.includes').map(s => s.trim().replace(/[()]/g, ''));
			return { path, expectedValue, operation: 'includes' };
		}

		return { path: mapping, operation: 'exists' };
	}

	private static parseMappingCondition(mapping: string): { traitPath: string; expectedValue?: unknown; operation: string } {
		if (mapping.includes(' === ')) {
			const [traitPath, expectedValue] = mapping.split(' === ').map(s => s.trim().replace(/['"]/g, ''));
			return { traitPath, expectedValue, operation: 'equals' };
		}

		if (mapping.includes('.includes(')) {
			const [traitPath, expectedValue] = mapping.split('.includes(').map(s => s.trim().replace(/[()"]/g, ''));
			return { traitPath, expectedValue, operation: 'includes' };
		}

		return { traitPath: mapping.trim(), operation: 'exists' };
	}
}
