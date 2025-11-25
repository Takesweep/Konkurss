import { createSignal, createEffect, For, Show } from "solid-js";
import "./WeightChart.css";

interface ChartDataPoint {
	timestamp: string;
	value: number;
	confidence: number;
	change: number;
	isInitial?: boolean;
}

interface ChartSeries {
	series: string;
	data: ChartDataPoint[];
}

interface WeightChartProps {
	chartData: ChartSeries[];
	filters: {
		subcultureId: string;
		traitKey: string;
	};
	width?: number;
	height?: number;
}

export const WeightChart = (props: WeightChartProps) => {
	const [canvasRef, setCanvasRef] = createSignal<HTMLCanvasElement>();
	const [hoveredPoint, setHoveredPoint] = createSignal<{ x: number; y: number; data: ChartDataPoint; series: string } | null>(null);

	const colors = [
		'#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
		'#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'
	];

	const drawChart = () => {
		const canvas = canvasRef();
		if (!canvas || !props.chartData.length) return;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const width = props.width || 800;
		const height = props.height || 600;

		canvas.width = width;
		canvas.height = height;

		const padding = { top: 40, right: 40, bottom: 60, left: 60 };
		const chartWidth = width - padding.left - padding.right;
		const chartHeight = height - padding.top - padding.bottom;

		const hasValidData = props.chartData.some(series => series.data && series.data.length > 0);
		if (!hasValidData) {
			ctx.fillStyle = '#f0f0f0';
			ctx.font = '16px var(--font-main)';
			ctx.textAlign = 'center';
			ctx.fillText('No data available for selected filters', width / 2, height / 2);
			return;
		}
		let minY = 1, maxY = -1;
		let minTime = new Date('3000-01-01').getTime();
		let maxTime = new Date('1970-01-01').getTime();
		let dataPointCount = 0;

		props.chartData.forEach((series) => {
			if (!series.data || !series.data.length) return;

			series.data.forEach(point => {
				if (point.value !== undefined && point.value !== null) {
					minY = Math.min(minY, point.value);
					maxY = Math.max(maxY, point.value);
				}
				const time = new Date(point.timestamp).getTime();
				if (!isNaN(time)) {
					minTime = Math.min(minTime, time);
					maxTime = Math.max(maxTime, time);
					dataPointCount++;
				}
			});
		});

		const yRange = maxY - minY || 0.1;
		const timeRange = maxTime - minTime || 1;

		ctx.fillStyle = 'rgba(10, 10, 18, 0.95)';
		ctx.fillRect(0, 0, width, height);

		ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
		ctx.lineWidth = 1;

		for (let i = 0; i <= 5; i++) {
			const y = padding.top + (chartHeight * i) / 5;
			ctx.beginPath();
			ctx.moveTo(padding.left, y);
			ctx.lineTo(padding.left + chartWidth, y);
			ctx.stroke();
			const value = maxY - (yRange * i) / 5;
			ctx.fillStyle = '#b8b8b8';
			ctx.font = '12px var(--font-main)';
			ctx.textAlign = 'right';
			ctx.fillText(value.toFixed(2), padding.left - 10, y + 4);
		}

		for (let i = 0; i <= 5; i++) {
			const x = padding.left + (chartWidth * i) / 5;
			ctx.beginPath();
			ctx.moveTo(x, padding.top);
			ctx.lineTo(x, padding.top + chartHeight);
			ctx.stroke();
		}

		ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(padding.left, padding.top);
		ctx.lineTo(padding.left, padding.top + chartHeight);
		ctx.lineTo(padding.left + chartWidth, padding.top + chartHeight);
		ctx.stroke();

		props.chartData.forEach((series, seriesIndex) => {
			if (!series.data || series.data.length === 0) return;

			const color = colors[seriesIndex % colors.length];
			ctx.strokeStyle = color;
			ctx.lineWidth = 2;
			ctx.beginPath();

			series.data.forEach((point, pointIndex) => {
				if (point.value === undefined || point.value === null) return;

				const time = new Date(point.timestamp).getTime();
				if (isNaN(time)) return;

				const x = padding.left + ((time - minTime) / timeRange) * chartWidth;
				const y = padding.top + ((maxY - point.value) / yRange) * chartHeight;

				if (pointIndex === 0) {
					ctx.moveTo(x, y);
				} else {
					ctx.lineTo(x, y);
				}
			});

			ctx.stroke();

			series.data.forEach(point => {
				if (point.value === undefined || point.value === null) return;

				const time = new Date(point.timestamp).getTime();
				if (isNaN(time)) return;

				const x = padding.left + ((time - minTime) / timeRange) * chartWidth;
				const y = padding.top + ((maxY - point.value) / yRange) * chartHeight;

				if (point.isInitial) {
					ctx.fillStyle = color;
					ctx.strokeStyle = '#ffffff';
					ctx.lineWidth = 2;
					ctx.fillRect(x - 4, y - 4, 8, 8);
					ctx.strokeRect(x - 4, y - 4, 8, 8);
				} else {
					ctx.fillStyle = color;
					ctx.beginPath();
					ctx.arc(x, y, 3, 0, 2 * Math.PI);
					ctx.fill();
				}
			});
		});

		ctx.fillStyle = '#f0f0f0';
		ctx.font = 'bold 16px var(--font-main)';
		ctx.textAlign = 'center';
		ctx.fillText('Weight Evolution Over Time', width / 2, 25);

		ctx.font = '14px var(--font-main)';
		ctx.textAlign = 'center';
		ctx.fillStyle = '#b8b8b8';
		ctx.fillText('Time', width / 2, height - 10);

		ctx.save();
		ctx.translate(15, height / 2);
		ctx.rotate(-Math.PI / 2);
		ctx.fillText('Weight Value', 0, 0);
		ctx.restore();
	};

	const handleMouseMove = (event: MouseEvent) => {
		const canvas = canvasRef();
		if (!canvas || !props.chartData.length) return;

		const rect = canvas.getBoundingClientRect();
		const x = event.clientX - rect.left;
		const y = event.clientY - rect.top;

		const width = props.width || 800;
		const height = props.height || 600;
		const padding = { top: 40, right: 40, bottom: 60, left: 60 };
		const chartWidth = width - padding.left - padding.right;
		const chartHeight = height - padding.top - padding.bottom;

		if (x < padding.left || x > padding.left + chartWidth ||
			y < padding.top || y > padding.top + chartHeight) {
			setHoveredPoint(null);
			return;
		}

		let minY = 1, maxY = -1;
		let minTime = new Date('3000-01-01').getTime();
		let maxTime = new Date('1970-01-01').getTime();

		props.chartData.forEach((series) => {
			if (!series.data || !series.data.length) return;

			series.data.forEach(point => {
				if (point.value !== undefined && point.value !== null) {
					minY = Math.min(minY, point.value);
					maxY = Math.max(maxY, point.value);
				}
				const time = new Date(point.timestamp).getTime();
				if (!isNaN(time)) {
					minTime = Math.min(minTime, time);
					maxTime = Math.max(maxTime, time);
				}
			});
		});

		const yRange = maxY - minY || 0.1;
		const timeRange = maxTime - minTime || 1;

		let nearestPoint: { x: number; y: number; data: ChartDataPoint; series: string; distance: number } | null = null;

		props.chartData.forEach((series) => {
			if (!series.data || !series.data.length) return;

			series.data.forEach(point => {
				if (point.value === undefined || point.value === null) return;

				const time = new Date(point.timestamp).getTime();
				if (isNaN(time)) return;

				const px = padding.left + ((time - minTime) / timeRange) * chartWidth;
				const py = padding.top + ((maxY - point.value) / yRange) * chartHeight;

				const distance = Math.sqrt((x - px) ** 2 + (y - py) ** 2);

				if (distance < 10 && (!nearestPoint || distance < nearestPoint.distance)) {
					nearestPoint = { x: px, y: py, data: point, series: series.series, distance };
				}
			});
		});

		setHoveredPoint(nearestPoint);
	};

	createEffect(() => {
		drawChart();
	});

	return (
		<div class="weight-chart-container">
			<div class="chart-controls">
				<span>Subculture: {props.filters.subcultureId}</span>
				<span>Trait: {props.filters.traitKey}</span>
				<span>Updated: {new Date().toLocaleString()}</span>
			</div>

			<div class="chart-wrapper">
				<canvas
					ref={setCanvasRef}
					onMouseMove={handleMouseMove}
					onMouseLeave={() => setHoveredPoint(null)}
					class="weight-chart"
				/>

				<Show when={hoveredPoint()}>
					<div
						class="tooltip"
						style={{
							left: `${hoveredPoint()!.x}px`,
							top: `${hoveredPoint()!.y - 40}px`
						}}
					>
						<div><strong>{hoveredPoint()!.series}</strong></div>
						<div>Value: {hoveredPoint()!.data.value.toFixed(3)}</div>
						<div>Time: {hoveredPoint()!.data.isInitial ? 'Initial Weight' : new Date(hoveredPoint()!.data.timestamp).toLocaleString()}</div>
						<div>Change: {hoveredPoint()!.data.change > 0 ? '+' : ''}{hoveredPoint()!.data.change.toFixed(3)}</div>
						<div>Confidence: {(hoveredPoint()!.data.confidence * 100).toFixed(1)}%</div>
						<Show when={hoveredPoint()!.data.isInitial}>
							<div style="color: #4ECDC4; font-weight: bold;">★ Initial Weight</div>
						</Show>
					</div>
				</Show>
			</div>

			<div class="legend">
				<div class="legend-section">
					<div class="legend-title">Series:</div>
					<For each={props.chartData}>
						{(series, seriesIndex) => (
							<div class="legend-item">
								<div
									class="legend-color"
									style={{ background: colors[seriesIndex() % colors.length] }}
								/>
								<span>{series.series}</span>
							</div>
						)}
					</For>
				</div>
				<div class="legend-section">
					<div class="legend-title">Point Types:</div>
					<div class="legend-item">
						<div class="legend-point-initial"></div>
						<span>Initial Weight</span>
					</div>
					<div class="legend-item">
						<div class="legend-point-regular"></div>
						<span>Updated Weight</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default WeightChart;
