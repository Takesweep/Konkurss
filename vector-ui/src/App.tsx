import { createEffect, createSignal, Show } from "solid-js";
import {
	Subculture,
	AnalysisResults,
	QuestionnaireSubmissionRequest,
	FeedbackData,
	QuestionnaireSubmissionResponse
} from "@vector-shared/types";
import Questionnaire from "./components/Questionnaire.tsx";
import ResultsDisplay from "./components/ResultsDisplay.tsx";
import LandingPage from "./components/LandingPage.tsx";
import AdminDashboard from "./components/AdminDashboard.tsx";
import Text from "./components/Text.tsx";
import Button from "./components/Button.tsx";
import "./shared.css";
import "./App.css";
declare global {
	interface ImportMetaEnv {
		VITE_API_URL?: string;
	}

	interface ImportMeta {
		env: ImportMetaEnv;
	}
}

function App() {
	const [currentScreen, setCurrentScreen] = createSignal<'landing' | 'questionnaire' | 'results' | 'admin'>("landing");
	const [results, setResults] = createSignal<QuestionnaireSubmissionResponse["data"] | null>(null);
	const [loading, setLoading] = createSignal<boolean>(false);
	const [error, setError] = createSignal<string | null>(null);
	// const [traits, setTraits] = createSignal<Record<string, any>>({});
	const [subcultures, setSubcultures] = createSignal<Record<string, Subculture>>({});
	const [appLoading, setAppLoading] = createSignal<boolean>(true);

	const API_BASE_URL = import.meta.env.VITE_API_URL ||
		"http://localhost:5000/api";

	createEffect(() => {
		const loadData = async () => {
			try {
				const [_traitsRes, subculturesRes] = await Promise.all([
					// fetch(`${API_BASE_URL}/traits`),
					Promise.resolve({ json: () => ({ traits: {} }) }),
					fetch(`${API_BASE_URL}/subcultures`),
				]);

				// const traitsData = await traitsRes.json();
				const subculturesData = await subculturesRes.json();
				// setTraits(traitsData.traits || {});
				
				// Convert array to record if needed
				const subculturesArray = subculturesData.subcultures || [];
				const subculturesRecord = Array.isArray(subculturesArray) 
					? subculturesArray.reduce((acc: Record<string, Subculture>, sub: Subculture) => {
						acc[sub.id] = sub;
						return acc;
					}, {})
					: subculturesArray;
					
				setSubcultures(subculturesRecord);

				// Check for result ID in URL
				const urlParams = new URLSearchParams(window.location.search);
				const resultId = urlParams.get("result");
				if (resultId) {
					const savedResult = localStorage.getItem(`vector_result_${resultId}`);
					if (savedResult) {
						try {
							const parsedResult = JSON.parse(savedResult);
							setResults(parsedResult);
							setCurrentScreen("results");
						} catch (e) {
							console.error("Failed to parse saved result", e);
						}
					}
				}
			} catch (err) {
				console.error("Error loading initial data:", err);
				setError("Failed to load application data");
			} finally {
				setAppLoading(false);
			}
		};

		loadData();
	});

	const handleSubmitQuestionnaire = async (data: QuestionnaireSubmissionRequest) => {
		setLoading(true);
		setError(null);
		try {
			const response = await fetch(
				`${API_BASE_URL}/questionnaire/submit`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify(data),
				},
			);

			const result = await response.json();

			if (result.success) {
				const resultData = result.data as QuestionnaireSubmissionResponse["data"];
				setResults(resultData);
				setCurrentScreen("results");

				// Save to localStorage and update URL
				if (resultData.entryId) {
					localStorage.setItem(`vector_result_${resultData.entryId}`, JSON.stringify(resultData));
					const newUrl = `${window.location.pathname}?result=${resultData.entryId}`;
					window.history.pushState({ path: newUrl }, "", newUrl);
				}
			} else {
				setError(result.error || "Failed to submit questionnaire");
				setCurrentScreen("questionnaire");
			}
		} catch (err) {
			console.error("Error submitting questionnaire:", err);
			setError(
				"Failed to submit questionnaire. Please check your connection and try again.",
			);
			setCurrentScreen("questionnaire");
		} finally {
			setLoading(false);
		}
	};

	const handleStartOver = () => {
		setCurrentScreen("questionnaire");
		setResults(null);
		setError(null);
		// Clear URL param
		window.history.pushState({}, "", window.location.pathname);
	};

	const handleStartTest = () => {
		setCurrentScreen("questionnaire");
	};

	const handleFeedbackSubmit = async (feedback: FeedbackData) => {
		try {
			const response = await fetch(`${API_BASE_URL}/feedback/submit`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					entryId: feedback.entryId,
					feedback: feedback
				}),
			});

			const result = await response.json();
			if (!result.success) {
				throw new Error(result.error || 'Failed to submit feedback');
			}

			console.log('Feedback submitted successfully');
		} catch (error) {
			console.error('Error submitting feedback:', error);
			throw error;
		}
	};

	const handleAdminAccess = () => {
		setCurrentScreen("admin");
	};

	return (
		<div class="app">
			<Show when={currentScreen() !== "landing" && currentScreen() !== "admin"}>
				<header class="app-header">
					<Text type="heading" variant="primary" size="2xl">
						Vector Attractiveness
					</Text>
					<Text type="body" variant="primary">
						Discover which subcultures find you attractive
					</Text>
					<Button
						variant="secondary"
						size="sm"
						onClick={handleAdminAccess}
					>
						Admin
					</Button>
				</header>
			</Show>

			<main class="app-main">
				<Show when={error()}>
					<div class="error-message">
						<Text>{error()}</Text>
						<Button variant="secondary" size="sm" onClick={() => setError(null)}>
							Dismiss
						</Button>
					</div>
				</Show>

				<Show when={appLoading()}>
					<div class="loading-screen">
						<Text>Loading...</Text>
					</div>
				</Show>

				<Show when={!appLoading()}>
					<Show when={currentScreen() === "landing"}>
						<LandingPage
							subcultures={subcultures()}
							onStart={handleStartTest}
						/>
					</Show>

					<Show when={currentScreen() === "questionnaire"}>
						<div
							style={{
								opacity: loading() ? 0.6 : 1,
								"pointer-events": loading() ? "none" : "auto",
							}}
						>
							<Questionnaire
								onSubmit={handleSubmitQuestionnaire}
								subcultures={subcultures()}
							/>
						</div>
					</Show>

					<Show when={currentScreen() === "results" && results()}>
						<Show
							when={!loading()}
							fallback={
								<div class="loading-screen">
									<Text variant="primary">Calculating your results...</Text>
								</div>
							}
						>
							<ResultsDisplay
								results={results()?.results || undefined}
								onStartOver={handleStartOver}
								subcultures={subcultures()}
								traitAnalysis={results()?.results?.traitAnalysis || {}}
								onFeedbackSubmit={handleFeedbackSubmit}
								entryId={results()?.entryId}
							/>
						</Show>
					</Show>

					<Show when={currentScreen() === "admin"}>
						<AdminDashboard
							onBack={() => setCurrentScreen("landing")}
						/>
					</Show>
				</Show>
			</main>

			<footer class="app-footer">
				<Text type="caption" variant="secondary">
					Experimental psychology test | Data collected for research
					purposes
				</Text>
			</footer>
		</div>
	);
}

export default App;
