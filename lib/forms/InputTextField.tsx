import { cn, Label } from '../base';
import { type Field, useField, useFieldValidationError } from '../carots';
import { Input } from '../ui/input';
import { useFormGrid } from './FormGrid';
import { fieldLayout } from './fieldLayout';

export function InputTextField<T extends Field<string>>({
	label,
	field,
	grid,
	className,
	...props
}: {
	label: string;
	field: T;
	/** Forces the grid layout on/off; by default follows the parent FormGrid */
	grid?: boolean;
} & Omit<React.ComponentProps<'input'>, 'value' | 'onChange'>) {
	const l = fieldLayout(useFormGrid(grid));
	const [value, setValue] = useField(field);
	const disabled =
		(field.disabled ? field.disabled() : false) || props.disabled;
	const visible = field.visible ? field.visible() : true;
	const validError = useFieldValidationError(field);

	if (field.effects) {
		field.effects.map((effect) => effect());
	}

	const ErrorAppend = () => {
		return (
			<>
				{validError?.param && (
					<Label
						className="text-destructive flex-1 text-left"
						raw
						prepend=" "
						value={`(${validError.param})`}
					/>
				)}
			</>
		);
	};

	return (
		visible && (
			<div className={l.root}>
				<Label className={l.label} value={label} />
				<div
					className={cn(
						l.value,
						validError !== null && 'flex-col items-stretch gap-1',
					)}
				>
					<Input
						{...props}
						className={className}
						value={value}
						disabled={disabled}
						aria-invalid={validError !== null}
						maxLength={field.max || undefined}
						onChange={(e) => setValue(e.currentTarget.value)}
					/>
					{validError && (
						<div className="flex flex-row gap-1">
							<Label
								className="text-destructive flex-1 text-left"
								append={<ErrorAppend />}
								value={validError.msg}
							/>
						</div>
					)}
				</div>
			</div>
		)
	);
}
