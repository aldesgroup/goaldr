import { toast } from './toast';

export type ToastKind = 'success' | 'error' | 'info' | 'warning';

/** Shows a toast; errors stay longer, as they are the ones that need to be read. */
export function showToast(
	kind: ToastKind,
	title: string,
	description?: string,
) {
	return toast.add({
		type: kind,
		title,
		...(description ? { description } : {}),
		timeout: kind === 'error' ? 10000 : 4000,
	});
}
