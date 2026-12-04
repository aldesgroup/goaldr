import { getAuthHeaders } from '../auth/useAuth';
import { getGoaldrConfig } from '../settings';

// When Goald respond with 1 business object
export interface singleGoaldResponse<ObjectType> {
	object: ObjectType;
	statusCode: number;
	status: string;
	message: string;
}

// This function allows to post data to a given URL, then set the result within the caller's context using the given state setter
export const postFormValuesAndSetResult = async <InputType, ResultType>(
	path: string,
	data: InputType,
	setResult: React.Dispatch<React.SetStateAction<ResultType | undefined>>,
	failIfNotOK: boolean,
) => {
	try {
		// starting fresh
		setResult(undefined);

		// HTTP calling
		const response = await fetch(getGoaldrConfig().ApiURL + path, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				...(await getAuthHeaders()),
			},
			body: JSON.stringify(data),
		});

		// reading the response
		const result = (await response.json()) as singleGoaldResponse<ResultType>;

		// something not cool happened
		if (!response.ok && failIfNotOK) {
			throw new Error(
				'Error ' +
					result.statusCode +
					' (' +
					result.status +
					'): ' +
					result.message,
			);
		}

		// we're good, let's set the result
		if (response.ok) {
			setResult(result.object as ResultType);
		} else {
			setResult({} as ResultType);
		}
	} catch (error) {
		// just logging for now...
		console.error(error);
	}
};
