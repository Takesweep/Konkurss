import { createEffect, createSignal, onCleanup } from "solid-js";

interface TraitSliderProps {
	value: number;
	min?: number;
	max?: number;
	step?: number;
	onChange: (value: number) => void;
}

function TraitSlider(props: TraitSliderProps) {
	let sliderRef: HTMLDivElement | undefined;
	const [isDragging, setIsDragging] = createSignal(false);
	const [dragDirection, setDragDirection] = createSignal<'forward' | 'backward' | null>(null);
	const [lastValue, setLastValue] = createSignal(props.value);

	const handleMouseDown = (e: MouseEvent) => {
		setIsDragging(true);
		const currentValue = props.value;
		setLastValue(currentValue);
		updateSliderValue(e);
	};

	const updateSliderValue = (e: MouseEvent) => {
		if (!sliderRef) return;

		const rect = sliderRef.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const rawPercentage = x / rect.width;
		const clampedPercentage = Math.max(0, Math.min(1, rawPercentage));

		const min = props.min || 0;
		const max = props.max || 1;
		const step = props.step || 0.01;
		const rawValue = min + (max - min) * clampedPercentage;
		const newValue = Math.round(rawValue / step) * step;

		if (newValue !== lastValue()) {
			if (newValue > lastValue()) {
				setDragDirection('forward');
			} else if (newValue < lastValue()) {
				setDragDirection('backward');
			}
			setLastValue(newValue);
			props.onChange(newValue);
		}
	};

	const handleMouseMove = (e: MouseEvent) => {
		if (isDragging()) {
			updateSliderValue(e);
		}
	};

	const handleMouseUp = () => {
		setIsDragging(false);
		setDragDirection(null);
	};

	createEffect(() => {
		if (isDragging()) {
			document.addEventListener("mousemove", handleMouseMove);
			document.addEventListener("mouseup", handleMouseUp);
		}

		onCleanup(() => {
			document.removeEventListener("mousemove", handleMouseMove);
			document.removeEventListener("mouseup", handleMouseUp);
		});
	});

	const getPercentage = () => {
		const min = props.min || 0;
		const max = props.max || 1;
		const value = props.value;
		if (isNaN(value)) {
			return 50;
		}

		const percentage = ((value - min) / (max - min)) * 100;
		return Math.max(0, Math.min(100, percentage));
	};

	const getSliderClass = () => {
		let classes = "";
		if (isDragging()) {
			classes += "dragging ";
		}
		const direction = dragDirection();
		if (direction === "backward") {
			classes += "slider-backward";
		} else if (direction === "forward") {
			classes += "slider-forward";
		}
		return classes.trim();
	};

	return (
		<div class="custom-slider-container">
			<div
				class={`custom-slider ${getSliderClass()}`}
				ref={sliderRef}
				onMouseDown={handleMouseDown}
				style={{ "user-select": "none" }}
			>
				<div class="slider-track">
					<div
						class="slider-progress"
						style={{ width: `${getPercentage()}%` }}
					/>
				</div>
				<div
					class="slider-thumb"
					style={{
						left: `${getPercentage()}%`,
						...(isDragging() && { transition: "none !important" }),
					}}
				/>
			</div>
		</div>
	);
}

export default TraitSlider;
