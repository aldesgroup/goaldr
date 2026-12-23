import { type ModelData, newField, newModel } from '..';
import * as _boStatus from './_boStatus';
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

const Key = newField('Key', {
	initialValue: '',
});

const Lang = newField('Lang', {
	initialValue: '',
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

const Namespace = newField('Namespace', {
	initialValue: '',
});

const Status = newField<_boStatus.BoStatus>('Status', {
	initialValue: _boStatus.DELETED,
	options: _boStatus.Options,
});

const Value = newField('Value', {
	initialValue: '',
});

const preID = newField('preID', {
	initialValue: 0,
});

export const translation = newModel('/rest/translation', {
	CreatedByID,
	Creation,
	CreatorKind,
	Key,
	Lang,
	Modification,
	ModifiedByID,
	ModifierKind,
	Namespace,
	Status,
	Value,
	preID,
});

export type TranslationAsType = ModelData<typeof translation>;
