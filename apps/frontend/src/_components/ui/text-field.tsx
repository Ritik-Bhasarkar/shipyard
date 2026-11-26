import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type TextInputProps = InputHTMLAttributes<HTMLInputElement>;
type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export const TextArea = ({ className = "", ...props }: TextAreaProps) => (
	<textarea className={`ui-text-field ui-text-field--textarea ${className}`.trim()} {...props} />
);

const TextInput = ({ className = "", ...props }: TextInputProps) => (
	<input className={`ui-text-field ${className}`.trim()} {...props} />
);

export default TextInput;
