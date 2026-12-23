import { Button, Label } from '../base';
import type { SaveGoaldModelsOptions } from '../carots';
import { type SaveTarget, useSaveModelsWithToasts } from './models';
import { useUnsavedChangesGuard } from './useUnsavedChangesGuard';

/**
 * The button saving the dirty models of a form, toasting the outcome, and also guarding against
 * leaving the page with unsaved changes. It's disabled when there's nothing to save, or when some
 * field is invalid. The `targets` array must be stable (e.g. defined at the module's level).
 */
export function SaveButton({
	targets,
	onDone,
	options,
	label = 'Save',
	className,
}: {
	targets: SaveTarget[];
	/** Called once everything was saved */
	onDone?: () => void;
	options?: Partial<SaveGoaldModelsOptions>;
	label?: string;
	className?: string | undefined;
}) {
	const { dirty, saving, invalid, save } = useSaveModelsWithToasts(targets, {
		...options,
		...(onDone && { onDone }),
	});
	useUnsavedChangesGuard(dirty);

	return (
		<Button
			className={className}
			disabled={!dirty || saving || invalid}
			onClick={() => void save()}
		>
			<Label value={label} />
		</Button>
	);
}
