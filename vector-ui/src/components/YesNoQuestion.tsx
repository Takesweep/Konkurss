import { createEffect, createSignal } from "solid-js";
import { Question, QuestionnaireResponse } from "@vector-shared/types";
import { LockIcon } from "./icons/index.ts";
import Text from "./Text.tsx";
import Button from "./Button.tsx";

interface YesNoQuestionProps {
	question: Question;
	responses?: QuestionnaireResponse;
	onChange: (questionId: string, value: boolean) => void;
	canHide?: boolean;
	isHidden?: boolean;
	onToggleHide?: (questionId: string) => void;
	hasError?: boolean;
	isRequired?: boolean;
}

function YesNoQuestion(props: YesNoQuestionProps) {
	const [value, setValue] = createSignal(
		props.responses?.[props.question.id] ?? null,
	);

	createEffect(() => {
		setValue(props.responses?.[props.question.id] ?? null);
	});

	const handleChange = (newValue: boolean) => {
		setValue(newValue);
		props.onChange(props.question.id, newValue);
	};

	return (
		<div class={`yes-no-question ${props.hasError ? "has-error" : ""}`}>
			<Text type="subheading" variant="primary" as="h3">
				{props.question.text}
				{props.isRequired && <span class="required-indicator">*</span>}
			</Text>
			{props.question.sensitive && (
				<Text class="sensitive-indicator" size="xs" weight="medium">
					<LockIcon width="14" height="14" /> Sensitive
				</Text>
			)}
			<div class="yes-no-options">
				<Button
					class={`option-button input-base ${value() === true ? "selected" : ""
						}`}
					onClick={() => handleChange(true)}
					variant={value() === true ? "primary" : "secondary"}
				>
					Yes
				</Button>
				<Button
					class={`option-button input-base ${value() === false ? "selected" : ""
						}`}
					onClick={() => handleChange(false)}
					variant={value() === false ? "primary" : "secondary"}
				>
					No
				</Button>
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

export default YesNoQuestion;
