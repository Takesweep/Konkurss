import { JSX, ParentProps, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

export type TextProps = {
	type?: "heading" | "subheading" | "label" | "body" | "caption";
	size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
	variant?: "primary" | "secondary" | "tertiary" | "error";
	weight?: "normal" | "bold" | "semibold" | "medium" | "light";
	gradient?: boolean;
	as?: string;
	class?: string;
};

const Text = (props: TextProps & ParentProps & { style?: JSX.CSSProperties; }) => {
	const [local, rest] = splitProps(props, [
		"type",
		"size",
		"variant",
		"weight",
		"gradient",
		"as",
		"class",
		"children",
	]);

	const getDefaultElement = () => {
		switch (local.type) {
			case "heading":
				return "h1";
			case "subheading":
				return "h2";
			case "label":
				return "label";
			default:
				return "p";
		}
	};

	const Component = local.as || getDefaultElement();

	const getTextClasses = () => {
		const classes = ["text"];
		if (local.type) {
			classes.push(`text-${local.type}`);
		}

		const mode = {
			size: local.size,
			weight: local.weight,
		};
		if (!mode.size && local.type) {
			switch (local.type) {
				case "heading":
					mode.size = "3xl";
					break;
				case "subheading":
					mode.size = "xl";
					break;
				case "body":
					mode.size = "md";
					break;
				case "label":
				case "caption":
					mode.size = "sm";
					break;
			}
		}

		if (mode.size) {
			classes.push(`text-${mode.size}`);
		}

		if (local.variant) {
			classes.push(`text-${local.variant}`);
		}

		if (!mode.weight && local.type) {
			switch (local.type) {
				case "heading":
					mode.weight = "bold";
					break;
				case "subheading":
					mode.weight = "semibold";
					break;
				case "label":
					mode.weight = "medium";
					break;
				case "body":
				case "caption":
					mode.weight = "normal";
					break;
			}
		}

		if (mode.weight) {
			classes.push(`text-weight-${mode.weight}`);
		}

		if (local.gradient) {
			classes.push("text-gradient");
		}

		if (local.class) {
			classes.push(local.class);
		}

		return classes.join(" ");
	};
	return (
		<Dynamic component={Component} class={getTextClasses()} {...rest}>
			{local.children}
		</Dynamic>
	);
};

export default Text;
