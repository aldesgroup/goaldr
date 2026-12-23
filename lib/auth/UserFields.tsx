import { Link } from '@tanstack/react-router';
import { Label } from '../base';
import { useLoadModel } from '../carots';
import { FormGrid, InputTextField, ReadOnlyField } from '../forms';
import type { SaveTarget } from '../forms/models';
import { user } from '../models/user';

/** What to save for these fields; the generic update endpoint of the users takes a list of users */
export const userTarget: SaveTarget = { model: user, list: true };

/**
 * All the fields of a user, as returned by Goald; only the first and last names can be changed.
 * Saving is up to the form embedding these fields, with `userTarget`.
 * @param data - the user, e.g. as returned by `GET /rest/user/<id>`
 * @param profile - the route to the actual profile of this user, if any
 */
export function UserFields(props: {
	data: Record<string, unknown> | null | undefined;
	profile?: string;
}) {
	useLoadModel(user, props.data);

	return (
		<div className="flex flex-col gap-4">
			<FormGrid>
				<ReadOnlyField label="Status" field={user.Status} />
				<ReadOnlyField label="Creation" field={user.Creation} />
				<ReadOnlyField label="Modification" field={user.Modification} />
				<ReadOnlyField label="Realm" field={user.Realm} />
				<ReadOnlyField label="Authentication ID" field={user.UniqueAuthID} />
				<ReadOnlyField label="Principal status" field={user.PrincipalStatus} />
				<ReadOnlyField label="Principal level" field={user.PrincipalLevel} />
				<ReadOnlyField label="Email" field={user.Email} />
				<InputTextField label="First name" field={user.FirstName} />
				<InputTextField label="Last name" field={user.LastName} />
				<ReadOnlyField label="Full name" field={user.FullName} />
			</FormGrid>
			{props.profile && (
				<Link to={props.profile} className="text-devotion-action underline">
					<Label value="See the profile" />
				</Link>
			)}
		</div>
	);
}
