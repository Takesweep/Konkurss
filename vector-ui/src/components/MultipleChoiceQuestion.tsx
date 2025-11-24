import { createEffect, createSignal, For } from "solid-js";
import { Question, QuestionnaireResponse } from "@vector-shared/types";
import { LockIcon } from "./icons/index.ts";
import Text from "./Text.tsx";

interface MultipleChoiceQuestionProps {
	question: Question;
	responses?: QuestionnaireResponse;
	onChange: (questionId: string, value: string) => void;
	canHide?: boolean;
	isHidden?: boolean;
	onToggleHide?: (questionId: string) => void;
	hasError?: boolean;
	isRequired?: boolean;
}

function MultipleChoiceQuestion(props: MultipleChoiceQuestionProps) {
	const [value, setValue] = createSignal(
		props.responses?.[props.question.id] ?? null,
	);

	createEffect(() => {
		setValue(props.responses?.[props.question.id] ?? null);
	});

	const handleChange = (selectedValue: string) => {
		setValue(selectedValue);
		props.onChange(props.question.id, selectedValue);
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
					{(option) => (
						<label class="option-label input-base">
							<input
								type="radio"
								name={props.question.id}
								value={option}
								checked={value() === option}
								onChange={() => handleChange(option)}
							/>
							<Text variant="primary" class="option-text">
								{option}
							</Text>
						</label>
					)}
				</For>
			</div>
			{props.canHide && props.question.sensitive && (
				<label class="hide-trait-checkbox">
					<input
						type="checkbox"
						checked={props.isHidden || false}
						onChange={() => props.onToggleHide?.(props.question.id)}
					/>
					Hide this sensitive trait
				</label>
			)}
		</div>
	);
}

export default MultipleChoiceQuestion;
