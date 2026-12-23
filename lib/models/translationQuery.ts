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

const Page = newField('Page', {
	initialValue: 0,
});

const PageSize = newField('PageSize', {
	initialValue: 0,
});

const Status = newField<_boStatus.BoStatus>('Status', {
	initialValue: _boStatus.DELETED,
	options: _boStatus.Options,
});

const preID = newField('preID', {
	initialValue: 0,
});

export const translationQuery = newModel('/rest/translationquery', {
	CreatedByID,
	Creation,
	CreatorKind,
	Key,
	Modification,
	ModifiedByID,
	ModifierKind,
	Namespace,
	Page,
	PageSize,
	Status,
	preID,
});

export type TranslationQueryAsType = ModelData<typeof translationQuery>;
