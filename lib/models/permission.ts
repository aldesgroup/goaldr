import { type ModelData, newField, newModel } from '../carots';
import * as _boStatus from './_boStatus';
import * as _permissionType from './_permissionType';
import * as _principalKind from './_principalKind';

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

const PermissionType = newField<_permissionType.PermissionType>(
	'PermissionType',
	{
		initialValue: _permissionType.UNKNOWN,
		options: _permissionType.Options,
		mandatory: true,
	},
);

const ResourceType = newField('ResourceType', {
	initialValue: '',
	max: 24,
	mandatory: true,
});

const Status = newField<_boStatus.BoStatus>('Status', {
	initialValue: _boStatus.DELETED,
	options: _boStatus.Options,
});

const preID = newField('preID', {
	initialValue: 0,
});

export const permission = newModel('/rest/permission', {
	CreatedByID,
	Creation,
	CreatorKind,
	Modification,
	ModifiedByID,
	ModifierKind,
	PermissionType,
	ResourceType,
	Status,
	preID,
});

export type PermissionAsType = ModelData<typeof permission>;
