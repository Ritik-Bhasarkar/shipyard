import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	variant?: "primary" | "secondary" | "ghost";
};

const Button = ({ className = "", variant = "primary", ...props }: ButtonProps) => (
	<button className={`ui-button ui-button--${variant} ${className}`.trim()} {...props} />
);

export default Button;
