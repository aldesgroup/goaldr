import { useState } from 'react';
import { Button, Label } from '../base';
import type { UserAsType } from '../models';
import * as _principalLevel from '../models/_principalLevel';
import * as _principalStatus from '../models/_principalStatus';
import { Input } from '../ui/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '../ui/select';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '../ui/table';
import { getJSON } from '../utils';

const UserSearchPath = '/rest/user';

// the user properties as returned by the API, which are displayed here
type FoundUser = Pick<
	UserAsType,
	| 'id'
	| 'firstName'
	| 'lastName'
	| 'email'
	| 'creation'
	| 'principalLevel'
	| 'principalStatus'
>;

interface SearchFields {
	firstName: string;
	lastName: string;
	creationMin: string;
	creationMax: string;
	principalLevel: string;
	principalStatus: string;
}

const emptyFields: SearchFields = {
	firstName: '',
	lastName: '',
	creationMin: '',
	creationMax: '',
	principalLevel: '',
	principalStatus: '',
};

const anyOption = { value: '', label: 'Any' };

const labelOf = (
	options: { value: number; label: string }[],
	value: number | null | undefined,
) =>
	options.find((option) => option.value === value)?.label ?? `${value ?? ''}`;

// min creation date: the start of the chosen day; max creation date: the end of the chosen day
const toTimestamp = (date: string, endOfDay: boolean) =>
	new Date(
		`${date}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}`,
	).toISOString();

function buildQueryString(fields: SearchFields) {
	const params = new URLSearchParams();
	if (fields.firstName) params.set('firstName', fields.firstName);
	if (fields.lastName) params.set('lastName', fields.lastName);
	if (fields.creationMin)
		params.set('creationMin', toTimestamp(fields.creationMin, false));
	if (fields.creationMax)
		params.set('creationMax', toTimestamp(fields.creationMax, true));
	if (fields.principalLevel)
		params.set('principalLevel', fields.principalLevel);
	if (fields.principalStatus)
		params.set('principalStatus', fields.principalStatus);
	return params.toString();
}

function TextSearchField(props: {
	label: string;
	value: string;
	type?: string;
	onChange: (value: string) => void;
}) {
	return (
		<div className="flex flex-col gap-1.5">
			<Label value={props.label} />
			<Input
				type={props.type ?? 'text'}
				value={props.value}
				onChange={(e) => props.onChange(e.target.value)}
			/>
		</div>
	);
}

function EnumSearchField(props: {
	label: string;
	value: string;
	options: { value: number; label: string }[];
	onChange: (value: string) => void;
}) {
	const items = [
		anyOption,
		...props.options.map((o) => ({ value: `${o.value}`, label: o.label })),
	];
	return (
		<div className="flex flex-col gap-1.5">
			<Label value={props.label} />
			<Select
				items={items}
				value={props.value}
				onValueChange={(value) => props.onChange(value ?? '')}
			>
				<SelectTrigger className="w-full">
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{items.map((item) => (
						<SelectItem key={item.value} value={item.value}>
							{item.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	);
}

/**
 * A page to search for users, and list the ones found: the search fields are laid out in 3 columns,
 * and the search is sent to the users endpoint when clicking the search button.
 */
export function UserSearch() {
	const [fields, setFields] = useState<SearchFields>(emptyFields);
	const [users, setUsers] = useState<FoundUser[] | null>(null);
	const [searching, setSearching] = useState(false);

	const setField = (name: keyof SearchFields) => (value: string) =>
		setFields((current) => ({ ...current, [name]: value }));

	const search = async () => {
		setSearching(true);
		const queryString = buildQueryString(fields);
		const result = await getJSON<FoundUser>(
			queryString ? `${UserSearchPath}?${queryString}` : UserSearchPath,
			// nothing found is not an error to the user
			{ toast: 'never' },
		);
		setUsers(result.ok ? (result.objectList ?? []) : []);
		setSearching(false);
	};

	return (
		<div className="flex flex-col gap-6 p-4">
			<form
				className="flex flex-col gap-4"
				onSubmit={(e) => {
					e.preventDefault();
					search();
				}}
			>
				<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					<TextSearchField
						label="First name"
						value={fields.firstName}
						onChange={setField('firstName')}
					/>
					<TextSearchField
						label="Last name"
						value={fields.lastName}
						onChange={setField('lastName')}
					/>
					<EnumSearchField
						label="Status"
						value={fields.principalStatus}
						options={_principalStatus.Options}
						onChange={setField('principalStatus')}
					/>
					<TextSearchField
						label="Created from"
						type="date"
						value={fields.creationMin}
						onChange={setField('creationMin')}
					/>
					<TextSearchField
						label="Created until"
						type="date"
						value={fields.creationMax}
						onChange={setField('creationMax')}
					/>
					<EnumSearchField
						label="Minimum level"
						value={fields.principalLevel}
						options={_principalLevel.Options}
						onChange={setField('principalLevel')}
					/>
				</div>
				<div>
					<Button submit disabled={searching}>
						Search
					</Button>
				</div>
			</form>

			{users && (
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>First name</TableHead>
							<TableHead>Last name</TableHead>
							<TableHead>Email</TableHead>
							<TableHead>Creation date</TableHead>
							<TableHead>Level</TableHead>
							<TableHead>Status</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{users.length === 0 ? (
							<TableRow>
								<TableCell colSpan={6}>No user found</TableCell>
							</TableRow>
						) : (
							users.map((user, index) => (
								<TableRow key={user.id ?? index}>
									<TableCell>{user.firstName}</TableCell>
									<TableCell>{user.lastName}</TableCell>
									<TableCell>{user.email}</TableCell>
									<TableCell>
										{user.creation
											? new Date(user.creation).toLocaleDateString()
											: ''}
									</TableCell>
									<TableCell>
										{labelOf(_principalLevel.Options, user.principalLevel)}
									</TableCell>
									<TableCell>
										{labelOf(_principalStatus.Options, user.principalStatus)}
									</TableCell>
								</TableRow>
							))
						)}
					</TableBody>
				</Table>
			)}
		</div>
	);
}
