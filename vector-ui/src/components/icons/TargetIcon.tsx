import { IconProps } from "./shared.ts";

function TargetIcon(props: IconProps) {
	return (
		<svg
			class={props.class || "target-icon"}
			width={props.width || 16}
			height={props.height || 16}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<circle
				cx="12"
				cy="12"
				r="10"
				stroke="currentColor"
				stroke-width="2"
				fill="none"
			/>
			<circle
				cx="12"
				cy="12"
				r="6"
				stroke="currentColor"
				stroke-width="2"
				fill="none"
			/>
			<circle cx="12" cy="12" r="2" fill="currentColor" />
		</svg>
	);
}

export default TargetIcon;
