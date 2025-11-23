import { IconProps } from "./shared.ts";

function SparkIcon(props: IconProps) {
	return (
		<svg
			class={props.class || "spark-icon"}
			width={props.width || 20}
			height={props.height || 20}
			viewBox="0 0 24 24"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			{...props}
		>
			<path
				d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
				fill="currentColor"
			/>
		</svg>
	);
}

export default SparkIcon;
