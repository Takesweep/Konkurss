import { createMemo, createSignal, For, Show } from "solid-js";
import {
	Subculture,
	AnalysisResults,
	TraitAnalysis,
	FeedbackData
} from "@vector-shared/types";
import { TargetIcon } from "./icons/index.ts";
import Text from "./Text.tsx";
import Button from "./Button.tsx";
import { FeedbackForm } from "./FeedbackForm.tsx";
import "./Text.css";
import "./ResultsDisplay.css";

interface ResultsDisplayProps {
	results?: AnalysisResults;
	traitAnalysis?: Record<string, TraitAnalysis>;
	subcultures?: Record<string, Subculture>;
	onStartOver?: () => void;
	onFeedbackSubmit?: (feedback: FeedbackData) => void;
	entryId?: string;
}

function ResultsDisplay(props: ResultsDisplayProps) {
	const [expandedScore, setExpandedScore] = createSignal<string | null>(null);
	const [showFeedbackForm, setShowFeedbackForm] = createSignal(false);
	const [copyButtonText, setCopyButtonText] = createSignal("Copy Result Link");

	const getSubcultureInfo = createMemo(() => {
		return props.subcultures || {};
	});

	const handleCopyLink = async () => {
		const url = props.entryId
			? `${window.location.origin}${window.location.pathname}?result=${props.entryId}`
			: window.location.href;

		try {
			await navigator.clipboard.writeText(url);
			setCopyButtonText("Copied!");
			setTimeout(() => setCopyButtonText("Copy Result Link"), 2000);
		} catch (err) {
			console.error("Failed to copy link:", err);
			setCopyButtonText("Failed to copy");
			setTimeout(() => setCopyButtonText("Copy Result Link"), 2000);
		}
	};

	const validateResults = (results: AnalysisResults | undefined) => {
		if (!results) {
			console.error("Results are undefined or null");
			return false;
		}

		if (!Array.isArray(results.topMatches) && !results.topMatches) {
			console.error("topMatches is not an array or is missing");
			return false;
		}

		if (!results.scores) {
			console.error("scores are missing from results");
			return false;
		}

		return true;
	};

	const getConfidenceColor = (confidence: number) => {
		if (confidence >= 80) return "#28a745";
		if (confidence >= 60) return "#ffc107";
		return "#dc3545";
	};

	const getConfidenceLabel = (confidence: number) => {
		if (confidence >= 80) return "High";
		if (confidence >= 60) return "Medium";
		return "Low";
	};

	const toggleExpanded = (subcultureId: string) => {
		console.log("Toggle expanded called for:", subcultureId);
		const newExpanded = expandedScore() === subcultureId ? null : subcultureId;
		console.log("Setting expanded to:", newExpanded);
		setExpandedScore(newExpanded);
	};

	const isSubcultureExpanded = (subcultureId: string) => {
		return expandedScore() === subcultureId;
	};

	return (
		<div class="results-container container-centered">
			{!validateResults(props.results)
				? (
					<div class="error-message card-base">
						<Text type="heading" variant="error" class="error-title">Error Loading Results</Text>
						<Text>
							There was an issue with your results. Please try taking the test
							again.
						</Text>
						<Button variant="primary" onClick={props.onStartOver}>
							Take Test Again
						</Button>
					</div>
				)
				: (
					<>
						<div class="results-header card-base">
							<Text type="heading" variant="primary" size="2xl" class="results-title">
								Your Attractiveness Alignment
							</Text>
							<Text variant="secondary" size="md" class="results-subtitle">
								Based on your responses, here are your top subculture matches
								with confidence intervals
							</Text>
						</div>

						<div class="matches-section card-base">
							<Text type="subheading" variant="primary" class="matches-title">Top Subculture Matches</Text>
							<Text variant="secondary" size="md" class="section-description">
								These subcultures align best with your traits and preferences
							</Text>
							<div class="matches-grid">
								<For each={props.results?.topMatches || []}>
									{(match, index) => {
										const subcultureId = match.subcultureId ||
											match.subcultureName;
										const subcultureData = getSubcultureInfo()[subcultureId];
										const confidenceColor = getConfidenceColor(
											match.confidence,
										);
										const confidenceLabel = getConfidenceLabel(
											match.confidence,
										);

										if (!match || typeof match !== "object") {
											console.error("Invalid match data:", match);
											return null;
										}

										return (
											<div
												class={`match-card enhanced card-base card-hover ${index() === 0 ? "top-match" : ""
													}`}
											>
												<Text variant="primary" class="match-rank">#{index() + 1}</Text>

												<div class="match-header">
													<Text type="subheading" variant="primary" as="h4" class="match-title">
														{subcultureData?.name || subcultureId}
													</Text>
													<div
														class="confidence-badge"
														style={{ "background-color": confidenceColor }}
													>
														{confidenceLabel} Confidence
													</div>
												</div>

												<div class="match-score-enhanced">
													<div class="score-main">
														<Text variant="primary" size="3xl" weight="bold" class="score-value">
															{(typeof match.similarity === "number"
																? match.similarity
																: 0).toFixed(1)}%
														</Text>
														<Text variant="secondary" size="md" weight="medium" class="margin-of-error">
															± {(typeof match.marginOfError === "number"
																? match.marginOfError
																: 0).toFixed(1)}%
														</Text>
													</div>
													<div class="score-bar-container">
														<div class="score-bar">
															<div
																class="score-fill"
																style={{
																	width: `${Math.min(
																		typeof match.similarity === "number"
																			? match.similarity
																			: 0,
																		100,
																	)
																		}%`,
																	"background-color": confidenceColor,
																}}
															/>
														</div>
														{match.marginOfError && (
															<div class="confidence-interval">
																<div
																	class="interval-range"
																	style={{
																		left: `${Math.max(
																			0,
																			(typeof match.similarity === "number"
																				? match.similarity
																				: 0) -
																			(typeof match.marginOfError ===
																				"number"
																				? match.marginOfError
																				: 0),
																		)
																			}%`,
																		width: `${Math.min(
																			100,
																			(typeof match.marginOfError === "number"
																				? match.marginOfError
																				: 0) * 2,
																		)
																			}%`,
																	}}
																/>
															</div>
														)}
													</div>
												</div>

												<div class="match-details section-background">
													<div class="detail-row">
														<Text variant="secondary" size="xs" weight="medium" class="detail-label">Confidence:</Text>
														<Text variant="primary" size="md" weight="semibold" class="detail-value">
															{(typeof match.confidence === "number"
																? match.confidence
																: 0).toFixed(1)}%
														</Text>
													</div>
													<div class="detail-row">
														<Text variant="secondary" size="xs" weight="medium" class="detail-label">Raw Similarity:</Text>
														<Text variant="primary" size="md" weight="semibold" class="detail-value">
															{(typeof match.similarity === "number"
																? match.similarity
																: 0).toFixed(1)}%
														</Text>
													</div>
												</div>

												{props.traitAnalysis &&
													props.traitAnalysis[subcultureId] && (
														<div class="trait-analysis">
															<Button
																variant="ghost"
																class="analysis-toggle input-base text-primary"
																onClick={() => toggleExpanded(subcultureId)}
															>
																{isSubcultureExpanded(subcultureId)
																	? "Hide"
																	: "Show"} Trait Analysis
															</Button>

															{isSubcultureExpanded(subcultureId) && (
																<div class="analysis-content section-background custom-scrollbar">
																	{(() => {
																		const analysis =
																			props.traitAnalysis[subcultureId];

																		return (
																			<div class="analysis-breakdown">
																				{analysis.matches &&
																					analysis.matches.length > 0 && (
																						<div class="analysis-section positive">
																							<Text type="subheading" as="h4" class="analysis-title">
																								<TargetIcon
																									width="16"
																									height="16"
																								/>{" "}
																								Strong Matches
																							</Text>
																							<For each={analysis.matches}>
																								{(matchItem) => (
																									<div class="trait-match">
																										<Text variant="primary" size="sm" class="trait-name">
																											{matchItem.trait}
																										</Text>
																										<Text class="trait-indicator positive">
																											+{matchItem.weight.toFixed(2)}
																										</Text>
																									</div>
																								)}
																							</For>
																						</div>
																					)}

																				{analysis.conflicts &&
																					analysis.conflicts.length > 0 && (
																						<div class="analysis-section negative">
																							<Text type="subheading" as="h4">⚠️ Potential Conflicts</Text>
																							<For each={analysis.conflicts}>
																								{(conflict) => (
																									<div class="trait-match">
																										<Text variant="primary" class="trait-name">
																											{conflict.trait}
																										</Text>
																										<Text class="trait-indicator negative">
																											{conflict.weight.toFixed(2)}
																										</Text>
																									</div>
																								)}
																							</For>
																						</div>
																					)}

																				{(!analysis.matches ||
																					analysis.matches.length === 0) &&
																					(!analysis.conflicts ||
																						analysis.conflicts.length === 0) &&
																					(
																						<div class="analysis-section">
																							<Text type="subheading" variant="primary" as="h4">📊 Analysis</Text>
																							<Text variant="secondary">
																								No strong trait matches found for
																								this subculture.
																							</Text>
																						</div>
																					)}
																			</div>
																		);
																	})()}
																</div>
															)}
														</div>
													)}

												{subcultureData && (
													<Text variant="secondary" class="match-description section-background">
														{subcultureData.description}
													</Text>
												)}
											</div>
										);
									}}
								</For>
							</div>
						</div>

						<div class="all-scores-section card-base">
							<Text type="subheading" variant="primary" class="all-scores-title">All Scores</Text>
							<div class="scores-list section-background">
								<For
									each={Array.isArray(props.results?.scores)
										? props.results.scores
										: Object.entries(props.results?.scores || {})}
								>
									{(scoreDataOrEntry) => {
										let subcultureName, scoreData;
										if (Array.isArray(scoreDataOrEntry)) {
											[subcultureName, scoreData] = scoreDataOrEntry;
										} else {
											scoreData = scoreDataOrEntry;
											subcultureName = scoreData.subcultureId ||
												scoreData.subcultureName;
										}
										const subcultureData = getSubcultureInfo()[subcultureName];
										const similarity = scoreData.similarity ||
											scoreData.confidenceAdjusted || 0;
										return (
											<div class="score-item">
												<div class="score-item-header">
													<Text variant="primary" weight="medium" class="score-item-name">
														{subcultureData?.name || subcultureName}
													</Text>
													<Text variant="primary" weight="semibold" class="score-item-percentage">
														{typeof similarity === "number"
															? similarity.toFixed(1)
															: similarity}%
													</Text>
												</div>
												<div class="score-item-bar">
													<div
														class="score-item-fill"
														style={{
															width: `${typeof similarity === "number"
																? similarity
																: parseFloat(similarity) || 0
																}%`,
														}}
													/>
												</div>
											</div>
										);
									}}
								</For>
							</div>
						</div>

						<div class="methodology-note card-base">
							<Text type="subheading" variant="primary" class="methodology-title">Understanding Your Results</Text>
							<Text>
								<strong>Confidence Score:</strong>{" "}
								How confident we are in this match based on our data
							</Text>
							<Text>
								<strong>Margin of Error:</strong>{" "}
								The statistical uncertainty range (± percentage points)
							</Text>
							<Text>
								<strong>Raw Similarity:</strong>{" "}
								The direct mathematical similarity before confidence adjustment
							</Text>
						</div>

						<div class="actions-section card-base">
							<Show when={props.entryId && props.onFeedbackSubmit}>
								<Button
									variant="secondary"
									onClick={() => setShowFeedbackForm(true)}
								>
									📝 Provide Feedback
								</Button>
							</Show>
							<Button variant="secondary" onClick={handleCopyLink}>
								🔗 {copyButtonText()}
							</Button>
							<Button variant="primary" onClick={props.onStartOver}>
								Take Test Again
							</Button>
						</div>
						<Show when={showFeedbackForm() && props.entryId && props.onFeedbackSubmit}>
							<FeedbackForm
								entryId={props.entryId!}
								scores={props.results?.topMatches.map((match: any) => ({
									subcultureId: match.subcultureId || match.subcultureName || '',
									subcultureName: match.subcultureName || match.subcultureId || '',
									similarity: typeof match.similarity === 'number' ? match.similarity : 0,
									confidenceAdjusted: typeof match.confidenceAdjusted === 'number' ? match.confidenceAdjusted : 0,
									confidence: typeof match.confidence === 'number' ? match.confidence : 0,
									marginOfError: typeof match.marginOfError === 'number' ? match.marginOfError : 0,
									weights: match.weights || {}
								})) || []}
								onSubmit={async (feedback: FeedbackData) => {
									try {
										await props.onFeedbackSubmit!(feedback);
										setShowFeedbackForm(false);
									} catch (error) {
										console.error('Error submitting feedback:', error);
										alert('Failed to submit feedback. Please try again.');
									}
								}}
								onClose={() => setShowFeedbackForm(false)}
							/>
						</Show>

						<div class="disclaimer card-base">
							<Text variant="secondary">
								<strong>Disclaimer:</strong>{" "}
								This is an experimental psychology test for research purposes.
								Results are based on self-reported preferences and should not be
								taken as scientific fact. They reflect general cultural trends
								and aesthetic preferences.
							</Text>
						</div>
					</>
				)}
		</div>
	);
}

export default ResultsDisplay;
