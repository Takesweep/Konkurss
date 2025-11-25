import { createEffect, createSignal, For, Show } from "solid-js";
import { Question, QuestionnaireResponse, QuestionOption } from "@vector-shared/types";
import { LockIcon } from "./icons/index.ts";
import Text from "./Text.tsx";

interface MultipleChoiceQuestionProps {
	question: Question;
	responses?: QuestionnaireResponse;
	onChange: (questionId: string, value: string | string[]) => void;
	canHide?: boolean;
	isHidden?: boolean;
	onToggleHide?: (questionId: string) => void;
	hasError?: boolean;
	isRequired?: boolean;
}

function MultipleChoiceQuestion(props: MultipleChoiceQuestionProps) {
	const [value, setValue] = createSignal<string | string[] | null>(
		props.responses?.[props.question.id] as string | string[] | null ?? null,
	);

	createEffect(() => {
		setValue(props.responses?.[props.question.id] as string | string[] | null ?? null);
	});

	const handleSingleChange = (selectedValue: string) => {
		setValue(selectedValue);
		props.onChange(props.question.id, selectedValue);
	};

	const handleMultipleChange = (selectedValue: string, checked: boolean) => {
		const current = Array.isArray(value()) ? (value() as string[]) : [];
		let newValue: string[];
		if (checked) {
			newValue = [...current, selectedValue];
		} else {
			newValue = current.filter(v => v !== selectedValue);
		}
		setValue(newValue);
		props.onChange(props.question.id, newValue);
	};

	const getOptionLabel = (option: string | QuestionOption) => {
		return typeof option === 'string' ? option : option.label;
	};

	const getOptionValue = (option: string | QuestionOption) => {
		return typeof option === 'string' ? option : option.value;
	};

	return (
		<div
			class={`multiple-choice-question ${props.hasError ? "has-error" : ""
				}`}
		>
			<Text type="subheading" variant="primary" as="h3">
				{props.question.text}
				{props.isRequired && <span class="required-indicator">*</span>}
			</Text>
			{props.question.sensitive && (
				<Text class="sensitive-indicator" size="xs" weight="medium">
					<LockIcon width="14" height="14" /> Sensitive
				</Text>
			)}
			<div class="multiple-choice-options">
				<For each={props.question.options || []}>
					{(option) => {
						const optValue = getOptionValue(option);
						const optLabel = getOptionLabel(option);
						return (
							<label class="option-label input-base">
								<Show when={props.question.type === 'multiple'} fallback={
									<input
										type="radio"
										name={props.question.id}
										value={optValue}
										checked={value() === optValue}
										onChange={() => handleSingleChange(optValue)}
									/>
								}>
									<input
										type="checkbox"
										name={props.question.id}
										value={optValue}
										checked={Array.isArray(value()) && (value() as string[]).includes(optValue)}
										onChange={(e) => handleMultipleChange(optValue, e.currentTarget.checked)}
									/>
								</Show>
								<Text variant="primary" class="option-text">
									{optLabel}
								</Text>
							</label>
						);
					}}
				</For>
			</div>
			{props.canHide && props.question.sensitive && (
				<label class="hide-trait-checkbox">
					<input
						type="checkbox"
						checked={props.isHidden || false}
						onChange={() => props.onToggleHide?.(props.question.id)}
					/>
					<Text variant="secondary" class="hide-trait-text">
						<LockIcon
							width="14"
							height="14"
							class="hide-icon"
						/>
						Hide this sensitive trait
					</Text>
				</label>
			)}
		</div>
	);
}

export default MultipleChoiceQuestion;
