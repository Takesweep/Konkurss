import { createSignal, createEffect, For, Show } from "solid-js";
import { SubcultureScore } from "../../../vector-shared/types/subculture.ts";
import { FeedbackData, SubcultureFeedback } from "../../../vector-shared/types/feedback.ts";
import { Modal } from "./Modal.tsx";
import Button from "./Button.tsx";
import Text from "./Text.tsx";
import "./FeedbackForm.css";

interface FeedbackFormProps {
	entryId: string;
	scores: SubcultureScore[];
	onSubmit: (feedback: FeedbackData) => void;
	onClose: () => void;
}

const StarRating = (props: {
	value: number;
	onChange: (rating: number) => void;
	label: string;
}) => {
	const [hoveredStar, setHoveredStar] = createSignal<number | null>(null);

	return (
		<div class="star-rating">
			<Text type="label" class="star-label">{props.label}</Text>
			<div class="stars">
				<For each={[1, 2, 3, 4, 5]}>
					{star => {
						const isFilled = () => star <= props.value;
						const hoveredValue = hoveredStar();
						const isHovered = hoveredValue !== null && star <= hoveredValue; // TODO: use this

						return (
							<button
								type="button"
								class={`star ${isFilled() ? 'filled' : ''}`}
								onClick={() => {
									props.onChange(star);
									setHoveredStar(null);
								}}
								onMouseEnter={() => setHoveredStar(star)}
								onMouseLeave={() => setHoveredStar(null)}
							>
								<span class="star-icon">★</span>
							</button>
						);
					}}
				</For>
			</div>
		</div>
	);
};

export const FeedbackForm = (props: FeedbackFormProps) => {
	const [overallAccuracy, setOverallAccuracy] = createSignal(3);
	const [subcultureFeedback, setSubcultureFeedback] = createSignal<SubcultureFeedback[]>([]);
	const [additionalComments, setAdditionalComments] = createSignal('');
	const [isSubmitting, setIsSubmitting] = createSignal(false);
	const [showDetailedFeedback, setShowDetailedFeedback] = createSignal(false);

	const [overallAccuracyKey, setOverallAccuracyKey] = createSignal(0);

	const updateOverallAccuracy = (newRating: number) => {
		setOverallAccuracy(newRating);
		setOverallAccuracyKey(prev => prev + 1);
	};
	const [subcultureRatings, setSubcultureRatings] = createSignal<Record<string, number>>({});

	createEffect(() => {
		const currentFeedback = subcultureFeedback();

		if (currentFeedback.length === 0 || currentFeedback.length !== props.scores.length) {
			const initialFeedback = props.scores.map(score => ({
				subcultureId: score.subcultureId,
				accuracyRating: 3,
				isRealWorldMatch: false,
				comment: ''
			}));
			setSubcultureFeedback(initialFeedback);
		}
	});

	createEffect(() => {
		const currentFeedback = subcultureFeedback();
		const newRatings: Record<string, number> = {};
		currentFeedback.forEach(f => {
			newRatings[f.subcultureId] = f.accuracyRating;
		});
		setSubcultureRatings(newRatings);
	});

	const handleSubcultureRatingChange = (subcultureId: string, rating: number) => {
		setSubcultureFeedback(prev =>
			prev.map(sf =>
				sf.subcultureId === subcultureId
					? { ...sf, accuracyRating: rating }
					: sf
			)
		);
	};

	const handleRealWorldMatchChange = (subcultureId: string, isMatch: boolean) => {
		setSubcultureFeedback(prev =>
			prev.map(sf =>
				sf.subcultureId === subcultureId
					? { ...sf, isRealWorldMatch: isMatch }
					: sf
			)
		);
	};

	const handleCommentChange = (subcultureId: string, comment: string) => {
		setSubcultureFeedback(prev =>
			prev.map(sf =>
				sf.subcultureId === subcultureId
					? { ...sf, comment }
					: sf
			)
		);
	};

	const handleSubmit = (e: Event) => {
		e.preventDefault();
		setIsSubmitting(true);

		const feedback: FeedbackData = {
			entryId: props.entryId,
			timestamp: new Date().toISOString(),
			subcultures: subcultureFeedback(),
			overallAccuracy: overallAccuracy(),
			additionalComments: additionalComments()
		};

		try {
			props.onSubmit(feedback);
			props.onClose();
		} catch (error) {
			console.error('Error submitting feedback:', error);
			alert('Failed to submit feedback. Please try again.');
		} finally {
			setIsSubmitting(false);
		}
	};

	return (
		<Modal
			isOpen={true}
			onClose={props.onClose}
			title="How accurate were your results?"
			size="md"
			loading={isSubmitting()}
		>
			<form onSubmit={handleSubmit}>
				<div class="overall-rating">
					<StarRating
						label="Overall Accuracy"
						value={overallAccuracy()}
						onChange={updateOverallAccuracy}
					/>
					<div class="rating-description">
						{overallAccuracy() <= 2 && 'Not very accurate'}
						{overallAccuracy() === 3 && 'Somewhat accurate'}
						{overallAccuracy() >= 4 && 'Very accurate'}
					</div>
				</div>

				<div class="subculture-feedback">
					<div class="subculture-feedback-header">
						<Text type="subheading" size="lg">Subculture-Specific Feedback</Text>
						<Button
							variant="secondary"
							class="toggle-detailed-button"
							onClick={() => setShowDetailedFeedback(!showDetailedFeedback())}
						>
							{showDetailedFeedback() ? 'Hide Details' : 'Show Details'}
							<span class={`toggle-icon ${showDetailedFeedback() ? 'expanded' : ''}`}>▼</span>
						</Button>
					</div>

					<Show when={showDetailedFeedback()}>
						<div class="detailed-feedback-content">
							<Text type="body" variant="secondary" class="feedback-instruction">
								Help us improve by rating your top matches:
							</Text>
							<For each={props.scores.slice(0, 3)}>
								{(score) => {
									const feedback = subcultureFeedback().find(
										sf => sf.subcultureId === score.subcultureId
									);
									if (!feedback) return null;

									return (
										<div class="subculture-feedback-item">
											<div class="subculture-item-header">
												<Text type="subheading" size="md">{score.subcultureName}</Text>
												<span class="score-badge">{score.similarity.toFixed(1)}% match</span>
											</div>
											<div class="feedback-row">
												<StarRating
													label="How accurate was this match?"
													value={subcultureRatings()[score.subcultureId] || 3}
													onChange={(rating) =>
														handleSubcultureRatingChange(score.subcultureId, rating)
													}
												/>
											</div>
											<div class="real-world-match">
												<label class="checkbox-label">
													<input
														type="checkbox"
														checked={feedback.isRealWorldMatch}
														onChange={(e) =>
															handleRealWorldMatchChange(
																score.subcultureId,
																e.target.checked
															)
														}
													/>
													<span>This subculture actually finds me attractive</span>
												</label>
											</div>
											<div class="comment-section">
												<Text type="label">Comments (optional)</Text>
												<textarea
													value={feedback.comment || ''}
													onChange={(e) =>
														handleCommentChange(score.subcultureId, e.target.value)
													}
													placeholder="Any additional thoughts about this match?"
													rows={2}
												/>
											</div>
										</div>
									);
								}}
							</For>
						</div>
					</Show>
				</div>

				<div class="additional-comments">
					{/* <Text type="label" for="additional-comments">
						Additional Comments (optional)
					</Text> */}
					<label for="additional-comments" class="comment-label">
						<Text type="label">Additional Comments (optional)</Text>
					</label>
					<textarea
						id="additional-comments"
						value={additionalComments()}
						onChange={(e) => setAdditionalComments(e.target.value)}
						placeholder="Any general feedback about your experience?"
						rows={4}
					/>
				</div>

				<div class="form-actions">
					<Button
						variant="secondary"
						onClick={props.onClose}
						disabled={isSubmitting()}
					>
						Cancel
					</Button>
					<Button
						variant="primary"
						type="submit"
						loading={isSubmitting()}
					>
						Submit Feedback
					</Button>
				</div>
			</form>
		</Modal>
	);
};
