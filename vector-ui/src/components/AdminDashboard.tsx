import { createSignal, createEffect, For, Show } from "solid-js";
import { FeedbackStats, WeightHistory } from "../../../vector-shared/types/feedback.ts";
import { WeightChart } from "./WeightChart.tsx";
import { Modal } from "./Modal.tsx";
import Text from "./Text.tsx";
import Button from "./Button.tsx";
import "./AdminDashboard.css";

interface ChartDataPoint {
	timestamp: string;
	value: number;
	confidence: number;
	change: number;
}

interface AdminDashboardProps {
	onBack?: () => void;
}

interface WeightStatus {
	summary: {
		totalSubcultures: number;
		totalWeights: number;
		averageConfidence: number;
		totalSampleSize: number;
		lastUpdated: string;
		totalUpdates: number;
	};
	subcultures: Array<{
		id: string;
		name: string;
		confidence: number;
		sampleSize: number;
		weightCount: number;
	}>;
	recentActivity: {
		avgChange: number;
		recentUpdatesCount: number;
		lastUpdate: string | null;
	};
}

export const AdminDashboard = (props: AdminDashboardProps) => {
	const [weightStatus, setWeightStatus] = createSignal<WeightStatus | null>(null);
	const [feedbackStats, setFeedbackStats] = createSignal<FeedbackStats | null>(null);
	const [weightHistory, setWeightHistory] = createSignal<WeightHistory | null>(null);
	const [selectedSubculture, setSelectedSubculture] = createSignal<string>('');
	const [selectedTrait, setSelectedTrait] = createSignal<string>('');
	const [isUpdating, setIsUpdating] = createSignal(false);
	const [updateMessage, setUpdateMessage] = createSignal<string>('');
	const [showChart, setShowChart] = createSignal(false);
	const [chartData, setChartData] = createSignal<Array<{ series: string, data: ChartDataPoint[] }>>([]);
	const [chartFilters, setChartFilters] = createSignal<{ subcultureId: string, traitKey: string }>({ subcultureId: '', traitKey: '' });

	const API_BASE_URL = import.meta.env.VITE_API_URL ||
		"http://localhost:5000/api";

	createEffect(() => {
		loadWeightStatus();
		loadFeedbackStats();
		loadWeightHistory();
	});

	const loadWeightStatus = async () => {
		try {
			const response = await fetch(`${API_BASE_URL}/admin/weights/status`);
			const data = await response.json();
			if (data.success) {
				setWeightStatus(data.data);
			}
		} catch (error) {
			console.error('Error loading weight status:', error);
		}
	};

	const loadFeedbackStats = async () => {
		try {
			const response = await fetch(`${API_BASE_URL}/feedback/stats`);
			const data = await response.json();
			if (data.success) {
				setFeedbackStats(data.data);
			}
		} catch (error) {
			console.error('Error loading feedback stats:', error);
		}
	};

	const loadWeightHistory = async () => {
		try {
			const response = await fetch(`${API_BASE_URL}/admin/weights/history?limit=100`);
			const data = await response.json();
			if (data.success) {
				setWeightHistory(data.data.history);
			}
		} catch (error) {
			console.error('Error loading weight history:', error);
		}
	};

	const updateWeights = async () => {
		setIsUpdating(true);
		setUpdateMessage('');

		try {
			const response = await fetch(`${API_BASE_URL}/admin/weights/update`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
			});

			const data = await response.json();
			if (data.success) {
				setUpdateMessage(`Successfully updated ${data.data.updatesCount} weights`);
				await loadWeightStatus();
				await loadWeightHistory();
			} else {
				setUpdateMessage(`Error: ${data.error}`);
			}
		} catch (error) {
			console.error('Error updating weights:', error);
			setUpdateMessage('Failed to update weights');
		} finally {
			setIsUpdating(false);
		}
	};

	const openChart = async () => {
		const subculture = selectedSubculture();
		const trait = selectedTrait();
		const params = new URLSearchParams();

		if (subculture) params.append('subcultureId', subculture);
		if (trait) params.append('traitKey', trait);

		try {
			setShowChart(false);
			const response = await fetch(`${API_BASE_URL}/admin/weights/chart?${params.toString()}`);

			if (!response.ok) {
				throw new Error(`HTTP error! status: ${response.status}`);
			}

			const data = await response.json();
			if (data.success) {
				setChartData(data.data.chartData);
				setChartFilters({
					subcultureId: subculture || 'all',
					traitKey: trait || 'all'
				});
				setShowChart(true);
			} else {
				throw new Error(data.error || 'Failed to load chart data');
			}
		} catch (error) {
			console.error('Error loading chart data:', error);
			setShowChart(false);
			setChartData([]);
		}
	};

	const getUniqueTraits = () => {
		if (!weightHistory()) return [];

		const traits = new Set<string>();
		weightHistory()?.updates.forEach(update => {
			traits.add(update.traitKey);
		});
		return Array.from(traits).sort();
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleString();
	};

	const getChangeColor = (change: number) => {
		if (change > 0) return '#28a745';
		if (change < 0) return '#dc3545';
		return '#6c757d';
	};

	return (
		<div class="admin-dashboard container-centered">
			<div class="admin-header">
				<Text type="heading" size="3xl">ASAT Admin Dashboard</Text>
				<div class="header-actions">
					<Button
						variant="secondary"
						onClick={props.onBack}
					>
						← Back to Quiz
					</Button>
				</div>
			</div>

			<Show when={weightStatus()}>
				<div class="status-section">
					<Text type="subheading">System Status</Text>
					<div class="status-grid">
						<div class="card-base card-hover">
							<Text type="label">Total Subcultures</Text>
							<Text type="body" size="xl" weight="bold">{weightStatus()?.summary.totalSubcultures}</Text>
						</div>
						<div class="card-base card-hover">
							<Text type="label">Total Weights</Text>
							<Text type="body" size="xl" weight="bold">{weightStatus()?.summary.totalWeights}</Text>
						</div>
						<div class="card-base card-hover">
							<Text type="label">Average Confidence</Text>
							<Text type="body" size="xl" weight="bold">{((weightStatus()?.summary.averageConfidence || 0) * 100).toFixed(1)}%</Text>
						</div>
						<div class="card-base card-hover">
							<Text type="label">Total Sample Size</Text>
							<Text type="body" size="xl" weight="bold">{weightStatus()?.summary.totalSampleSize}</Text>
						</div>
						<div class="card-base card-hover">
							<Text type="label">Total Updates</Text>
							<Text type="body" size="xl" weight="bold">{weightStatus()?.summary.totalUpdates}</Text>
						</div>
						<div class="card-base card-hover">
							<Text type="label">Last Updated</Text>
							<Text type="caption" variant="tertiary">
								{weightStatus()?.summary.lastUpdated ? formatDate(weightStatus()!.summary.lastUpdated) : 'Never'}
							</Text>
						</div>
					</div>
				</div>
			</Show>

			<Show when={feedbackStats()}>
				<div class="feedback-section">
					<Text type="subheading">Feedback Statistics</Text>
					<div class="feedback-grid">
						<div class="card-base card-hover">
							<Text type="label">Total Feedback</Text>
							<Text type="body" size="xl" weight="bold">{feedbackStats()?.totalFeedback}</Text>
						</div>
						<div class="card-base card-hover">
							<Text type="label">Average Accuracy</Text>
							<Text type="body" size="xl" weight="bold">{feedbackStats()?.averageAccuracy.toFixed(2)}/5</Text>
						</div>
					</div>

					<div class="card-base subculture-feedback">
						<Text type="subheading" size="lg">Subculture Feedback Breakdown</Text>
						<div class="subculture-grid">
							<For each={Object.entries(feedbackStats()?.subcultureStats || {})}>
								{([subcultureId, stats]) => (
									<div class="subculture-feedback-card">
										<Text type="body" weight="semibold">{subcultureId}</Text>
										<div class="feedback-stats">
											<Text type="caption" variant="secondary">Count: {stats.count}</Text>
											<Text type="caption" variant="secondary">Avg Rating: {stats.averageRating.toFixed(2)}/5</Text>
											<Text type="caption" variant="secondary">Match Rate: {(stats.realWorldMatchRate * 100).toFixed(1)}%</Text>
										</div>
									</div>
								)}
							</For>
						</div>
					</div>
				</div>
			</Show>

			<div class="weight-management">
				<Text type="subheading">Weight Management</Text>
				<div class="weight-controls">
					<Button
						variant="primary"
						onClick={updateWeights}
						disabled={isUpdating()}
						loading={isUpdating()}
					>
						{isUpdating() ? 'Updating...' : 'Update Weights Now'}
					</Button>

					<div class="chart-controls">
						<select
							class="input-base"
							value={selectedSubculture()}
							onChange={(e) => setSelectedSubculture(e.target.value)}
						>
							<option value="">All Subcultures</option>
							<For each={weightStatus()?.subcultures || []}>
								{(sub) => (
									<option value={sub.id}>{sub.name}</option>
								)}
							</For>
						</select>

						<select
							class="input-base"
							value={selectedTrait()}
							onChange={(e) => setSelectedTrait(e.target.value)}
						>
							<option value="">All Traits</option>
							<For each={getUniqueTraits()}>
								{(trait) => (
									<option value={trait}>{trait}</option>
								)}
							</For>
						</select>

						<Button
							variant="primary"
							onClick={openChart}
						>
							View Chart
						</Button>
					</div>
				</div>

				<Show when={updateMessage()}>
					<div class="update-message">
						<Text type="body" weight="medium">{updateMessage()}</Text>
					</div>
				</Show>
			</div>

			<Show when={weightHistory()?.updates.length}>
				<div class="recent-updates">
					<Text type="subheading">Recent Weight Updates</Text>
					<div class="card-base updates-table">
						<div class="table-header">
							<Text data-label="Timestamp" weight="semibold">Timestamp</Text>
							<Text data-label="Subculture" weight="semibold">Subculture</Text>
							<Text data-label="Trait" weight="semibold">Trait</Text>
							<Text data-label="Old Weight" weight="semibold">Old Weight</Text>
							<Text data-label="New Weight" weight="semibold">New Weight</Text>
							<Text data-label="Change" weight="semibold">Change</Text>
							<Text data-label="Confidence" weight="semibold">Confidence</Text>
						</div>
						<For each={weightHistory()?.updates.slice(-20).reverse() || []}>
							{(update) => (
								<div class="table-row">
									<Text data-label="Timestamp" variant="tertiary" size="xs">{formatDate(update.timestamp)}</Text>
									<Text
										data-label="Subculture"
										size="xs"
										style={{
											"font-family": "monospace",
											background: "rgba(124, 77, 255, 0.1)",
											border: "1px solid rgba(124, 77, 255, 0.2)",
											padding: "0.25rem 0.5rem",
											"border-radius": "0.1875em",
											color: "var(--accent-color)"
										}}
									>
										{update.subcultureId}
									</Text>
									<Text
										data-label="Trait"
										size="xs"
										style={{
											"font-family": "monospace",
											background: "rgba(124, 77, 255, 0.2)",
											border: "1px solid rgba(124, 77, 255, 0.3)",
											padding: "0.25rem 0.5rem",
											"border-radius": "0.1875em",
											color: "var(--accent-color)"
										}}
									>
										{update.traitKey}
									</Text>
									<Text data-label="Old Weight" size="sm">{update.oldWeight.toFixed(3)}</Text>
									<Text data-label="New Weight" size="sm">{update.newWeight.toFixed(3)}</Text>
									<Text
										style={{
											color: getChangeColor(update.change),
											"font-family": "monospace"
										}}
										data-label="Change"
										size="sm"
										weight="semibold"
									>
										{update.change > 0 ? '+' : ''}{update.change.toFixed(3)}
									</Text>
									<Text data-label="Confidence" size="sm">{(update.confidence * 100).toFixed(1)}%</Text>
								</div>
							)}
						</For>
					</div>
				</div>
			</Show>

			<Show when={showChart()}>
				<Modal
					isOpen={showChart()}
					onClose={() => setShowChart(false)}
					title="Weight Evolution Chart"
					size="xl"
				>
					<WeightChart
						chartData={chartData()}
						filters={chartFilters()}
						width={900}
						height={500}
					/>
				</Modal>
			</Show>
		</div>
	);
};

export default AdminDashboard;
