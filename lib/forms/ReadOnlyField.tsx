import { Label } from '../base';
import { type Field, useFieldValue } from '../carots';
import { useFormGrid } from './FormGrid';
import { fieldLayout } from './fieldLayout';

/** Shows a label and a value, laid out like the fields, without any way to change it */
export function ReadOnlyValue({
	label,
	children,
	grid,
}: {
	label: string;
	children?: React.ReactNode;
	/** Forces the grid layout on/off; by default follows the parent FormGrid */
	grid?: boolean;
}) {
	const l = fieldLayout(useFormGrid(grid));

	return (
		<div className={l.root}>
			<Label className={l.label} value={label} />
			<div className={l.value}>{children}</div>
		</div>
	);
}

/** Shows the value of a field, without any way to change it; enums show the label of the option */
export function ReadOnlyField<T extends Field<any>>({
	label,
	field,
	grid,
}: {
	label: string;
	field: T;
	/** Forces the grid layout on/off; by default follows the parent FormGrid */
	grid?: boolean;
}) {
	const value = useFieldValue(field);
	const visible = field.visible ? field.visible() : true;

	const option = field.options?.find((item) => item.value === value);

	return (
		visible && (
			<ReadOnlyValue label={label} {...(grid !== undefined ? { grid } : {})}>
				{option ? (
					<Label value={option.label} />
				) : (
					<span>
						{value instanceof Date
							? value.toLocaleString()
							: String(value ?? '')}
					</span>
				)}
			</ReadOnlyValue>
		)
	);
}
