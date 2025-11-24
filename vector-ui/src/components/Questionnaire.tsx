import { createMemo, createSignal, For, onMount, Show, batch } from "solid-js";
import {
	Question,
	QuestionnaireResponse,
	Subculture,
} from "@vector-shared/types";
import TraitSlider from "./TraitSlider.tsx";
import YesNoQuestion from "./YesNoQuestion.tsx";
import MultipleChoiceQuestion from "./MultipleChoiceQuestion.tsx";
import { LockIcon, WarningIcon } from "./icons/index.ts";
import Text from "./Text.tsx";
import Button from "./Button.tsx";
import "./Questionnaire.css";

declare global {
	interface ImportMetaEnv {
		VITE_API_URL?: string;
	}

	interface ImportMeta {
		env: ImportMetaEnv;
	}
}

interface QuestionnaireProps {
	onSubmit?: (submissionData: {
		responses: QuestionnaireResponse;
		contributionLevel: 'full' | 'private';
		hiddenTraits: string[];
		selectedSubcultures: string[];
	}) => void;
	subcultures?: Record<string, Subculture>;
}

function Questionnaire(props: QuestionnaireProps) {
	const [responses, setResponses] = createSignal<QuestionnaireResponse>({});
	const [questions, setQuestions] = createSignal<Question[]>([]);
	const [publicContribution, setPublicContribution] = createSignal<boolean>(false);
	const [hiddenTraits, setHiddenTraits] = createSignal<string[]>([]);
	const [selectedSubcultures, setSelectedSubcultures] = createSignal<string[]>([]);
	const [loading, setLoading] = createSignal<boolean>(false);
	const [showWarning, setShowWarning] = createSignal<boolean>(false);
	const [validationErrors, setValidationErrors] = createSignal<string[]>([]);
	const [hasSubmitted, setHasSubmitted] = createSignal<boolean>(false);

	const API_BASE_URL = (import.meta.env?.VITE_API_URL as string) ||
		"http://localhost:5000/api";

	onMount(async () => {
		try {
			const response = await fetch(
				`${API_BASE_URL}/questionnaire/questions`,
			);
			const data = await response.json();
			console.log('API resp', data);
			if (data.success) {
				const questions = data.data?.questions || data.questions || [];
				console.log('questions', questions);
				const initialResponses: QuestionnaireResponse = {};
				questions.forEach((question: Question) => {
					if (question.type === 'slider') {
						initialResponses[question.id] = 0.5;
					}
				});
				batch(() => {
					setQuestions(questions);
					setResponses(initialResponses);
				});
			}
		} catch (error) {
			console.error("Error fetching questions:", error);
		}
	});

	const handleResponseChange = (questionId: string, value: string | number | boolean | string[]) => {
		setResponses((prev) => ({
			...prev,
			[questionId]: value,
		}));
	};

	const toggleHiddenTrait = (questionId: string) => {
		setHiddenTraits((prev) => {
			const newHidden = prev.includes(questionId)
				? prev.filter((t) => t !== questionId)
				: [...prev, questionId];
			if (newHidden.length > 0 && publicContribution()) {
				setShowWarning(true);
			} else {
				setShowWarning(false);
			}

			return newHidden;
		});
	};

	const toggleSubculture = (subcultureName: string) => {
		setSelectedSubcultures((prev) =>
			prev.includes(subcultureName)
				? prev.filter((s) => s !== subcultureName)
				: [...prev, subcultureName]
		);
	};

	const validateRequiredFields = () => {
		const requiredFields = [
			"hair_style",
			"hair_color",
			"body_type",
			"fashion_style",
			"music_taste",
		];

		const errors = [];
		const currentResponses = responses();

		for (const field of requiredFields) {
			if (
				!currentResponses[field] || currentResponses[field] === "" ||
				currentResponses[field] === null
			) {
				errors.push(field);
			}
		}

		setValidationErrors(errors);
		return errors.length === 0;
	};

	const handleSubmit = (e: Event) => {
		e.preventDefault();

		if (hasSubmitted()) {
			return;
		}

		if (!validateRequiredFields()) {
			alert("Please answer all required questions before submitting.");
			return;
		}

		if (publicContribution() && hiddenTraits().length > 0) {
			alert(
				"You cannot contribute to the public dataset while hiding traits. Hiding traits prevents your data from improving the system for everyone. Please unhide traits to contribute or disable public contribution.",
			);
			return;
		}

		setLoading(true);
		setHasSubmitted(true);

		try {
			const submissionData = {
				responses: responses(),
				contributionLevel: (publicContribution() ? "full" : "private") as 'full' | 'private',
				hiddenTraits: hiddenTraits(),
				selectedSubcultures: selectedSubcultures(),
			};

			props.onSubmit?.(submissionData);
		} catch (error) {
			console.error("Error preparing questionnaire data:", error);
		} finally {
			setLoading(false);
		}
	};

	const renderQuestion = (question: Question) => {
		const isHidden = hiddenTraits().includes(question.id);
		const hasError = validationErrors().includes(question.id);
		const isRequired = [
			"hair_style",
			"hair_color",
			"body_type",
			"fashion_style",
			"music_taste",
		].includes(question.id);

		switch (question.type) {
			case "yes_no":
				return (
					<YesNoQuestion
						question={question}
						onChange={handleResponseChange}
						responses={responses()}
						canHide={question.sensitive}
						isHidden={isHidden}
						onToggleHide={toggleHiddenTrait}
						hasError={hasError}
						isRequired={isRequired}
					/>
				);
			case "multiple_choice":
				return (
					<MultipleChoiceQuestion
						question={question}
						onChange={handleResponseChange}
						responses={responses()}
						canHide={question.sensitive}
						isHidden={isHidden}
						onToggleHide={toggleHiddenTrait}
						hasError={hasError}
						isRequired={isRequired}
					/>
				);
			case "slider":
				return (
					<div class="trait-input-group section-background interactive-card">
						<div class="trait-header">
							<label>
								<Text variant="primary">
									{question.text}
								</Text>
							</label>
							{question.sensitive && (
								<label class="hide-trait-label">
									<input
										type="checkbox"
										checked={isHidden}
										onChange={() =>
											toggleHiddenTrait(question.id)}
										title="Hide this trait from public contribution"
									/>
									<Text variant="secondary" class="hide-trait-text">
										<LockIcon
											width="14"
											height="14"
											class="hide-icon"
										/>
										Hide this trait
									</Text>
								</label>
							)}
						</div>
						<div class="slider-container">
							<TraitSlider
								min={question.min || 0}
								max={question.max || 1}
								step={question.step || 0.1}
								value={(() => {
									const responseValue = responses()[question.id] ?? 0.5;
									return typeof responseValue === 'number' ? responseValue : 0.5;
								})()}
								onChange={(value: number) =>
									handleResponseChange(question.id, value)}
							/>
							<Text variant="primary" class="trait-value">
								{typeof (responses()[question.id] ?? 0.5) === 'number'
									? (responses()[question.id] as number).toFixed(1)
									: '0.5'}
							</Text>
						</div>
					</div>
				);
			default:
				return null;
		}
	};

	const groupedQuestions = createMemo(() => {
		const groups: Record<string, Question[]> = {
			physical: [],
			style: [],
			behavioral: [],
		};

		questions().forEach((question) => {
			if (groups[question.category]) {
				groups[question.category].push(question);
			}
		});

		return groups;
	});

	return (
		<div class="questionnaire-container container-centered">
			<form class="questionnaire-form card-base" onSubmit={handleSubmit}>
				<Text type="heading" size="2xl" gradient class="form-heading">
					Tell us about yourself
				</Text>

				<div class="subcultures-section section-background">
					<Text type="subheading" size="lg" class="section-title">
						Which subcultures do you feel like? (Select one or more)
					</Text>
					<div class="subcultures-grid">
						<For each={Object.entries(props.subcultures || {})}>
							{([subcultureKey, subcultureData]) => (
								<label class="subculture-checkbox input-base interactive-card">
									<div class="checkbox-layout">
										<input
											type="checkbox"
											checked={selectedSubcultures().includes(
												subcultureKey,
											)}
											onChange={() =>
												toggleSubculture(subcultureKey)}
										/>
										<div class="content-area">
											<Text
												type="body"
												variant="primary"
												weight="bold"
												size="md"
												class="subculture-name"
											>
												{subcultureData.name}
											</Text>
											<Text
												type="caption"
												variant="secondary"
												size="sm"
												class="subculture-desc"
											>
												{subcultureData.description}
											</Text>
										</div>
									</div>
								</label>
							)}
						</For>
					</div>
				</div>

				<Show when={questions().length > 0}>
					<div class="questions-section">
						<For each={Object.entries(groupedQuestions())}>
							{([category, categoryQuestions]) => (
								<div class={`category-section ${category}`}>
									<Text type="subheading" size="lg" variant="primary" class={`category-title category-${category}`}>
										{category.charAt(0).toUpperCase() +
											category.slice(1)} Traits
									</Text>
									<For each={categoryQuestions}>
										{(question) => (
											<div
												class={`question-wrapper section-background interactive-card ${validationErrors().includes(
													question.id,
												)
													? "has-error"
													: ""
													}`}
											>
												{renderQuestion(question)}
											</div>
										)}
									</For>
								</div>
							)}
						</For>
					</div>
				</Show>

				<div class="consent-section section-background">
					<label class="consent-label">
						<input
							type="checkbox"
							class="custom-checkbox"
							checked={publicContribution()}
							onChange={(e) => {
								setPublicContribution(e.target.checked);
								if (
									e.target.checked &&
									hiddenTraits().length > 0
								) {
									setShowWarning(true);
								} else {
									setShowWarning(false);
								}
							}}
						/>
						<Text variant="primary">
							I agree to contribute my responses to the public
							dataset to improve accuracy
						</Text>
					</label>

					{showWarning() && (
						<div class="warning-message">
							<Text type="body" variant="error">
								<WarningIcon
									width="16"
									height="16"
									class="inline-icon"
								/>{" "}
								<strong>Warning:</strong>{" "}
								You cannot contribute to the public dataset
								while hiding traits.
							</Text>
							<Text type="body" variant="secondary">
								Hiding traits prevents your data from improving
								the system for everyone. Please unhide all
								traits to contribute publicly.
							</Text>
							<Button
								variant="danger"
								size="sm"
								onClick={() => {
									setHiddenTraits([]);
									setShowWarning(false);
								}}
							>
								Unhide All Traits
							</Button>
						</div>
					)}

					<Text variant="secondary" class="privacy-note">
						Traits marked with{" "}
						<LockIcon width="14" height="14" class="inline-icon" />
						{" "}
						will not be included in public contributions
					</Text>
				</div>

				<Button
					variant="primary"
					type="submit"
					size="lg"
					fullWidth
					loading={loading()}
				>
					Get My Results
				</Button>
			</form>
		</div>
	);
}

export default Questionnaire;
