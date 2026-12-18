// ------------------------------------------------------------------------------------------------
// Calling a Goald backend, whichever the app (web, mobile): the app provides the base URL, the
// authentication headers and the way to notify the user.
// ------------------------------------------------------------------------------------------------

/**
 * When Goald responds with 1 business object
 * @category Http Utils
 */
export interface singleGoaldResponse<ObjectType> {
	object: ObjectType;
	statusCode: number;
	status: string;
	message: string;
}

/**
 * The envelope of what Goald returns, whatever the endpoint
 * @category Http Utils
 */
export interface goaldResult<ObjectType> {
	ok: boolean;
	statusCode: number;
	status: string;
	message: string;
	object?: ObjectType;
	objectList?: ObjectType[];
}

/**
 * @property toast - when to notify the status and message returned by Goald: by default, only when something went wrong
 * @property successTitle - the title of the notification on success, instead of the message returned by Goald
 * @category Http Utils
 */
export interface goaldRequestOptions {
	toast?: 'always' | 'errors' | 'never';
	successTitle?: string;
}

/**
 * What a Goald client needs from the app
 * @property getBaseURL - the URL of the Goald API, that the paths are appended to
 * @property getAuthHeaders - the headers authenticating the call; empty for anonymous calls
 * @property notify - tells the user about a status
 * @category Http Utils
 */
export interface GoaldClientConfig {
	getBaseURL: () => string;
	getAuthHeaders: () => Promise<Record<string, string>>;
	notify: (
		kind: 'success' | 'error',
		title: string,
		description?: string,
	) => void;
}

/**
 * Creates the functions calling a Goald backend. They never throw: failures (including network
 * ones) are returned, and notified unless `toast` says otherwise.
 * @category Http Utils
 */
export function createGoaldClient(config: GoaldClientConfig) {
	// Notifies the status code and message of a Goald response
	const toastGoaldResult = (
		result: Pick<
			goaldResult<unknown>,
			'ok' | 'statusCode' | 'status' | 'message'
		>,
		successTitle?: string,
	) => {
		if (result.ok) {
			config.notify(
				'success',
				successTitle ?? (result.message || result.status),
			);
		} else {
			config.notify(
				'error',
				`${result.statusCode || 'Error'} ${result.status}`.trim(),
				result.message,
			);
		}
	};

	// Calls a Goald endpoint with the given method
	const goaldRequest = async <ObjectType>(
		method: 'GET' | 'POST' | 'PUT' | 'DELETE',
		path: string,
		body?: unknown,
		options: goaldRequestOptions = {},
	): Promise<goaldResult<ObjectType>> => {
		let result: goaldResult<ObjectType>;

		try {
			const response = await fetch(config.getBaseURL() + path, {
				method,
				headers: {
					...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
					...(await config.getAuthHeaders()),
				},
				...(body !== undefined ? { body: JSON.stringify(body) } : {}),
			});

			const json = (await response.json().catch(() => ({}))) as Partial<
				singleGoaldResponse<ObjectType> & { objectList: ObjectType[] }
			>;

			result = {
				ok: response.ok,
				statusCode: json.statusCode ?? response.status,
				status: json.status ?? response.statusText,
				message: json.message ?? '',
				...(json.object !== undefined ? { object: json.object } : {}),
				...(json.objectList !== undefined
					? { objectList: json.objectList }
					: {}),
			};
		} catch (error) {
			console.error(error);
			result = {
				ok: false,
				statusCode: 0,
				status: 'Network error',
				message: error instanceof Error ? error.message : String(error),
			};
		}

		const mode = options.toast ?? 'errors';
		if (mode === 'always' || (mode === 'errors' && !result.ok)) {
			toastGoaldResult(result, options.successTitle);
		}

		return result;
	};

	const getJSON = <ObjectType>(path: string, options?: goaldRequestOptions) =>
		goaldRequest<ObjectType>('GET', path, undefined, options);

	const putJSON = <ObjectType>(
		path: string,
		body: unknown,
		options?: goaldRequestOptions,
	) => goaldRequest<ObjectType>('PUT', path, body, options);

	const postJSON = <ObjectType>(
		path: string,
		body: unknown,
		options?: goaldRequestOptions,
	) => goaldRequest<ObjectType>('POST', path, body, options);

	return {
		toastGoaldResult,
		goaldRequest,
		getJSON,
		putJSON,
		postJSON,
	};
}
