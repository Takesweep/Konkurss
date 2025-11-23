import { IconProps } from "./shared.ts";

function WarningIcon(props: IconProps) {
	return (
		<svg
			class={props.class || "warning-icon"}
			width={props.width || 16}
			height={props.height || 16}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<path
				d="M12 2L1 21h22L12 2zm0 3.5L19.5 19h-15L12 5.5zM11 10v4h2v-4h-2zm0 6v2h2v-2h-2z"
				fill="currentColor"
			/>
		</svg>
	);
}

export default WarningIcon;
