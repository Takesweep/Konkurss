import { ParentProps, splitProps } from "solid-js";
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

const Text = (props: TextProps & ParentProps) => {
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

		if (local.size) {
			classes.push(`text-${local.size}`);
		}

		if (local.variant) {
			classes.push(`text-${local.variant}`);
		}

		if (local.weight) {
			classes.push(`text-weight-${local.weight}`);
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
