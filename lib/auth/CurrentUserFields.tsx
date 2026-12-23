import { useLoadModel } from '../carots';
import { FormGrid, InputTextField, ReadOnlyField } from '../forms';
import { currentUser } from '../models/currentUser';
import { useAuth } from './useAuth';

/**
 * The "functional" fields of the user who's currently signed in: their email, and their first and last names,
 * the latter 2 being editable. Saving is up to the form embedding these fields.
 */
export function CurrentUserFields() {
	const { user } = useAuth();
	useLoadModel(currentUser, user);

	return (
		<FormGrid>
			<ReadOnlyField label="Email" field={currentUser.Email} />
			<InputTextField label="First name" field={currentUser.FirstName} />
			<InputTextField label="Last name" field={currentUser.LastName} />
		</FormGrid>
	);
}
