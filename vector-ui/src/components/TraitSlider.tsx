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

	const getEventPosition = (e: MouseEvent | TouchEvent) => {
		if ('touches' in e) {
			return e.touches[0].clientX;
		}
		return e.clientX;
	};

	const handleStart = (e: MouseEvent | TouchEvent) => {
		setIsDragging(true);
		const currentValue = props.value;
		setLastValue(currentValue);
		if ('touches' in e) {
			document.body.classList.add('slider-dragging');
		} else {
			e.preventDefault();
		}
		updateSliderValue(e);
	};

	const handleMouseDown = (e: MouseEvent) => {
		handleStart(e);
	};

	const handleTouchStart = (e: TouchEvent) => {
		handleStart(e);
	};

	const updateSliderValue = (e: MouseEvent | TouchEvent) => {
		if (!sliderRef) return;

		const rect = sliderRef.getBoundingClientRect();
		const clientX = getEventPosition(e);
		const x = clientX - rect.left;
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

	const handleMove = (e: MouseEvent | TouchEvent) => {
		if (isDragging()) {
			if ('touches' in e) {
				e.preventDefault();
			}
			updateSliderValue(e);
		}
	};

	const handleEnd = () => {
		setIsDragging(false);
		setDragDirection(null);
		document.body.classList.remove('slider-dragging');
	};

	const handleMouseMove = (e: MouseEvent) => {
		handleMove(e);
	};

	const handleTouchMove = (e: TouchEvent) => {
		handleMove(e);
	};

	const handleMouseUp = () => {
		handleEnd();
	};

	const handleTouchEnd = () => {
		handleEnd();
	};

	createEffect(() => {
		if (isDragging()) {
			document.addEventListener("mousemove", handleMouseMove);
			document.addEventListener("mouseup", handleMouseUp);
			document.addEventListener("touchmove", handleTouchMove, { passive: false });
			document.addEventListener("touchend", handleTouchEnd);
		}

		onCleanup(() => {
			document.removeEventListener("mousemove", handleMouseMove);
			document.removeEventListener("mouseup", handleMouseUp);
			document.removeEventListener("touchmove", handleTouchMove);
			document.removeEventListener("touchend", handleTouchEnd);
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
				onTouchStart={handleTouchStart}
				style={{
					"user-select": "none",
					"-webkit-user-select": "none",
					"-webkit-tap-highlight-color": "transparent",
					"touch-action": "none"
				}}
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
				>
					<div class="thumb-cap"></div>
					<div class="thumb-indicator"></div>
				</div>
			</div>
		</div>
	);
}

export default TraitSlider;
