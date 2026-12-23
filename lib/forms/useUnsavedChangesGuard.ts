import { useBlocker } from '@tanstack/react-router';
import { useTranslator } from '../settings';

/**
 * Asks for a confirmation before leaving the page (navigation, tab closing, reload...)
 * while there are unsaved changes.
 */
export function useUnsavedChangesGuard(dirty: boolean) {
	const { translate } = useTranslator();
	const origMessage = 'You have unsaved changes. Leave anyway?';
	const { translation, missing } = translate(origMessage);
	const message = missing
		? `${origMessage} (translation missing)`
		: translation;

	useBlocker({
		shouldBlockFn: () => dirty && !window.confirm(message),
		enableBeforeUnload: () => dirty,
		disabled: !dirty,
	});
}
