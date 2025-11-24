import { JSX, ParentProps, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";
import "./Button.css";

export type ButtonProps = {
	variant?: "primary" | "secondary" | "ghost" | "danger";
	size?: "sm" | "md" | "lg";
	disabled?: boolean;
	loading?: boolean;
	type?: "button" | "submit" | "reset";
	onClick?: (event: MouseEvent) => void;
	class?: string;
	children: JSX.Element;
	as?: string;
	leftIcon?: JSX.Element;
	rightIcon?: JSX.Element;
	fullWidth?: boolean;
};

const Button = (props: ButtonProps & ParentProps) => {
	const [local, rest] = splitProps(props, [
		"variant",
		"size",
		"disabled",
		"loading",
		"type",
		"onClick",
		"class",
		"children",
		"as",
		"leftIcon",
		"rightIcon",
		"fullWidth",
	]);

	const getDefaultElement = () => {
		return "button";
	};

	const Component = local.as || getDefaultElement();

	const getButtonClasses = () => {
		const classes = ["btn"];

		const variant = local.variant || "primary";
		classes.push(`btn-${variant}`);

		const size = local.size || "md";
		classes.push(`btn-${size}`);

		if (local.disabled) {
			classes.push("btn-disabled");
		}
		if (local.loading) {
			classes.push("btn-loading");
		}
		if (local.fullWidth) {
			classes.push("btn-full-width");
		}

		if (local.class) {
			classes.push(local.class);
		}

		return classes.join(" ");
	};

	const handleClick = (event: MouseEvent) => {
		if (local.disabled || local.loading) {
			event.preventDefault();
			return;
		}
		local.onClick?.(event);
	};

	return (
		<Dynamic
			component={Component}
			class={getButtonClasses()}
			type={local.type || "button"}
			disabled={local.disabled || local.loading}
			onClick={handleClick}
			{...rest}
		>
			{local.loading && (
				<span class="btn-spinner" aria-hidden="true"></span>
			)}
			{local.leftIcon && !local.loading && (
				<span class="btn-icon btn-icon-left">{local.leftIcon}</span>
			)}
			<span class="btn-content">{local.children}</span>
			{local.rightIcon && (
				<span class="btn-icon btn-icon-right">{local.rightIcon}</span>
			)}
		</Dynamic>
	);
};

export default Button;
