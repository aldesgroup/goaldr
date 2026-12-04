import { newField, newModel } from '~/vendor/goaldr';
import * as _principalKind from "./_principalKind"
import * as _boStatus from "./_boStatus"

const CreatedByID = newField('CreatedByID', {
    initialValue: 0?,
});

const Creation = newField<Date | null>('Creation', {
    initialValue: null?,
});

const CreatorKind = newField<_principalKind.PrincipalKind>('CreatorKind', {
    initialValue: _principalKind.UNKNOWN?,
    options: _principalKind.Options,
});

const Description = newField('Description', {
    initialValue: ?,
    max: 64,
});

const Modification = newField<Date | null>('Modification', {
    initialValue: null?,
});

const ModifiedByID = newField('ModifiedByID', {
    initialValue: 0?,
});

const ModifierKind = newField<_principalKind.PrincipalKind>('ModifierKind', {
    initialValue: _principalKind.UNKNOWN?,
    options: _principalKind.Options,
});

const Name = newField('Name', {
    initialValue: ?,
    max: 24,
    mandatory: true,
});

const Status = newField<_boStatus.BoStatus>('Status', {
    initialValue: _boStatus.DELETED?,
    options: _boStatus.Options,
});

const preID = newField('preID', {
    initialValue: 0?,
});

export const principalGroup = newModel('/rest/currentuser', {
    CreatedByID,
    Creation,
    CreatorKind,
    Description,
    Modification,
    ModifiedByID,
    ModifierKind,
    Name,
    Status,
    preID,
});
