import {
	type SaveGoaldModelsOptions,
	type SaveTarget,
	useSaveGoaldModels,
} from '../carots';
import { useTranslator } from '../settings';
import { showToast } from '../ui/showToast';
import { putJSON } from '../utils/http';

export type { SaveTarget };

/**
 * Saves the dirty models (see carots), toasting the status and message returned by Goald when
 * something went wrong, or a success message once everything was saved.
 */
export const useSaveModelsWithToasts = (
	targets: SaveTarget[],
	options: Partial<SaveGoaldModelsOptions> = {},
) => {
	const { translate } = useTranslator();

	return useSaveGoaldModels(targets, {
		put: putJSON,
		toastSuccess: (title) => {
			const { translation, missing } = translate(title);
			showToast(
				'success',
				missing ? `${title} [translation missing]` : translation,
			);
		},
		...options,
	});
};
