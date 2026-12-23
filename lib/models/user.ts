import {
	type ModelData,
	newField,
	newModel,
	newRelationship,
	type Relationship,
} from '../carots';
import * as _boStatus from './_boStatus';
import * as _principalKind from './_principalKind';
import * as _principalLevel from './_principalLevel';
import * as _principalStatus from './_principalStatus';
import type { PermissionAsType } from './permission';
import { permission } from './permission';
import type { PrincipalGroupAsType } from './principalGroup';
import { principalGroup } from './principalGroup';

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

const Email = newField('Email', {
	initialValue: '',
	max: 64,
	mandatory: true,
});

const FirstName = newField('FirstName', {
	initialValue: '',
	max: 24,
	mandatory: true,
});

const FullName = newField('FullName', {
	initialValue: '',
});

const LastName = newField('LastName', {
	initialValue: '',
	max: 32,
	mandatory: true,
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

const Realm = newField('Realm', {
	initialValue: '',
	max: 24,
	mandatory: true,
});

const Status = newField<_boStatus.BoStatus>('Status', {
	initialValue: _boStatus.DELETED,
	options: _boStatus.Options,
});

const UniqueAuthID = newField('UniqueAuthID', {
	initialValue: '',
	max: 64,
	mandatory: true,
});

const preID = newField('preID', {
	initialValue: 0,
});

const MemberOf: Relationship<{ data: PrincipalGroupAsType }, true> =
	newRelationship('MemberOf', {
		target: () => principalGroup,
		multiple: true,
	});

const Permissions: Relationship<{ data: PermissionAsType }, true> =
	newRelationship('Permissions', {
		target: () => permission,
		multiple: true,
	});

export const user = newModel('/rest/user', {
	CreatedByID,
	Creation,
	CreatorKind,
	Email,
	FirstName,
	FullName,
	LastName,
	Modification,
	ModifiedByID,
	ModifierKind,
	PrincipalLevel,
	PrincipalStatus,
	Realm,
	Status,
	UniqueAuthID,
	preID,
	MemberOf,
	Permissions,
});

export type UserAsType = ModelData<typeof user>;
