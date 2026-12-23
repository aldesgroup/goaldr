import { type ModelData, newField, newModel } from '..';
import * as _boStatus from './_boStatus';
import * as _principalKind from './_principalKind';
import * as _principalLevel from './_principalLevel';
import * as _principalStatus from './_principalStatus';

const CreatedByID = newField('CreatedByID', {
	initialValue: 0,
});

const Creation = newField<Date | null>('Creation', {
	initialValue: null,
});

const CreatorKind = newField<_principalKind.PrincipalKind>('CreatorKind', {
	initialValue: _principalKind.UNKNOWN,
	options: _principalKind.Options,
});

const Modification = newField<Date | null>('Modification', {
	initialValue: null,
});

const ModifiedByID = newField('ModifiedByID', {
	initialValue: 0,
});

const ModifierKind = newField<_principalKind.PrincipalKind>('ModifierKind', {
	initialValue: _principalKind.UNKNOWN,
	options: _principalKind.Options,
});

const Page = newField('Page', {
	initialValue: 0,
});

const PageSize = newField('PageSize', {
	initialValue: 0,
});

const Realm = newField('Realm', {
	initialValue: '',
	mandatory: false,
});

const Status = newField<_boStatus.BoStatus>('Status', {
	initialValue: _boStatus.DELETED,
	options: _boStatus.Options,
});

const UniqueAuthID = newField('UniqueAuthID', {
	initialValue: '',
	mandatory: false,
});

const preID = newField('preID', {
	initialValue: 0,
});

const CreationMax = newField<Date | null>('CreationMax', {
	initialValue: null,
});

const CreationMin = newField<Date | null>('CreationMin', {
	initialValue: null,
});

const FirstName = newField('FirstName', {
	initialValue: '',
});

const LastName = newField('LastName', {
	initialValue: '',
});

const PrincipalLevel = newField<_principalLevel.PrincipalLevel>(
	'PrincipalLevel',
	{
		initialValue: _principalLevel.NORMAL,
		options: _principalLevel.Options,
	},
);

const PrincipalStatus = newField<_principalStatus.PrincipalStatus>(
	'PrincipalStatus',
	{
		initialValue: _principalStatus.SUSPENDED,
		options: _principalStatus.Options,
	},
);

const PrincipalLevelMin = newField<_principalLevel.PrincipalLevel>(
	'PrincipalLevelMin',
	{
		initialValue: _principalLevel.NORMAL,
		options: _principalLevel.Options,
	},
);

export const userQuery = newModel('/rest/userquery', {
	CreatedByID,
	Creation,
	CreatorKind,
	Modification,
	ModifiedByID,
	ModifierKind,
	Page,
	PageSize,
	Realm,
	Status,
	UniqueAuthID,
	preID,
	CreationMax,
	CreationMin,
	FirstName,
	LastName,
	PrincipalLevel,
	PrincipalStatus,
	PrincipalLevelMin,
});

export type UserQueryAsType = ModelData<typeof userQuery>;
