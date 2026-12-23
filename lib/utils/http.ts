import { getAuthHeaders } from '../auth/useAuth';
import { createGoaldClient } from '../carots';
import { getGoaldrConfig } from '../settings';
import { showToast } from '../ui/showToast';

// The Goald client of the web apps, see carots
export const { toastGoaldResult, goaldRequest, getJSON, putJSON, postJSON } =
	createGoaldClient({
		getBaseURL: () => getGoaldrConfig().ApiURL,
		getAuthHeaders,
		notify: showToast,
	});
