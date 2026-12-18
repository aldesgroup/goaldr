import type { FieldAtom, FormAtom } from 'form-atoms';
import { formAtom, useForm } from 'form-atoms';
import { atom, type PrimitiveAtom, useAtomValue, useStore } from 'jotai';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
	type Field,
	type FieldMeta,
	type FieldMetaAtom,
	useFieldMeta,
	useFieldValidationError,
} from './fields';

// ------------------------------------------------------------------------------------------------
// Base structure for defining a model
// ------------------------------------------------------------------------------------------------

/**
 * The part of a model that does not depend on its fields: what the functions working with any
 * model need, e.g. to handle a list of different models
 * @category Forms Utils
 */
export type AnyModel = {
	_URL: string;
	_id: PrimitiveAtom<number>;
	_fields: Record<string, Field<any>>;
	_relationships: Record<string, Relationship<any, any>>;
	_form: FormAtom<any>;
	_states: FieldMetaAtom<any>[];
};

/**
 * A relationship of a model with another model, e.g. a profile with its employee data.
 * It is typed with the data of its target, wrapped in an object (`{ data: EmployeeData }`) so that
 * TypeScript only resolves it when needed: models can refer to each other, and it could not otherwise
 * infer types that depend on themselves. A relationship must be declared with an explicit type, for the same reason.
 * @property name - the name of the relationship, as in the backend
 * @property target - the model at the other end, given lazily; for a polymorphic relationship, the concrete one
 * @property multiple - true if the relationship holds a list of targets
 * @property required - true if the backend refuses the model without its target
 * @category Forms Utils
 */
export type Relationship<
	Wrapped extends { data: any } = { data: unknown },
	Multiple extends boolean = false,
> = {
	kind: 'relationship';
	name: string;
	target: () => AnyModel;
	multiple: Multiple;
	required: boolean;
	// never set, only here to carry the type of the target's data
	_data?: Wrapped;
};

/**
 * What a model is made of: fields, and relationships
 * @category Forms Utils
 */
export type ModelMembers = Record<
	string,
	Field<any> | Relationship<any, any>
>;

type FieldsOf<T extends ModelMembers> = {
	[K in keyof T as T[K] extends Relationship<any, any> ? never : K]: T[K];
};

type RelationshipsOf<T extends ModelMembers> = {
	[K in keyof T as T[K] extends Relationship<any, any> ? K : never]: T[K];
};

/**
 * Declares a relationship, to be listed among the fields when creating a model with `newModel`
 * @param name - the name of the relationship, as in the backend
 * @category Forms Utils
 */
export function newRelationship(
	name: string,
	specs: { target: () => AnyModel; multiple?: boolean; required?: boolean },
): Relationship<any, any> {
	return {
		kind: 'relationship',
		name,
		target: specs.target,
		multiple: specs.multiple ?? false,
		required: specs.required ?? false,
	};
}

const isRelationship = (
	member: Field<any> | Relationship<any, any>,
): member is Relationship<any, any> =>
	'kind' in member && member.kind === 'relationship';

/**
 * A Model contains the fields, relationships, form atom, and state atoms for a complete form setup.
 * The fields and the relationships are directly accessible on the model.
 * @property {FieldsOf<T>} _fields - The fields only
 * @property {RelationshipsOf<T>} _relationships - The relationships only
 * @property {FormAtom<{[K in keyof FieldsOf<T>]: FieldAtom<any>}>} _form - The form atom built from the fields
 * @property {FieldMetaAtom[]} _states - Array of all FieldMetaAtom from the fields
 * @property {PrimitiveAtom<number>} _id - The ID of the instance currently loaded in the model
 */
export type Model<T extends ModelMembers> = T & {
	_URL: string;
	_id: PrimitiveAtom<number>;
	_fields: FieldsOf<T>;
	_relationships: RelationshipsOf<T>;
	_form: FormAtom<{ [K in keyof FieldsOf<T>]: FieldAtom<any> }>;
	_states: FieldMetaAtom<any>[];
};

/**
 * The value type of a field
 * @category Forms Utils
 */
export type FieldValue<F> = F extends Field<infer V> ? V : never;

type RelationshipData<R> =
	R extends Relationship<infer Wrapped, infer Multiple>
		? Multiple extends true
			? Wrapped['data'][]
			: Wrapped['data']
		: never;

/**
 * The data of a model as returned by a backend: the ID, the fields' values, and the data of the loaded
 * relationships, all under their names starting with a lowercase letter. Everything is optional, as the
 * backend can omit the empty values, and the relationships that were not loaded.
 * @category Forms Utils
 */
export type ModelData<M extends AnyModel> = { id?: number } & {
	[K in keyof M['_fields'] as Uncapitalize<K & string>]?: FieldValue<
		M['_fields'][K]
	> | null;
} & {
	[K in keyof M['_relationships'] as Uncapitalize<K & string>]?: RelationshipData<
		M['_relationships'][K]
	> | null;
};

/**
 * Creates a new Model with fields, relationships, form atom, and state atoms.
 * @param {T} members - Object with named Field and Relationship objects
 * @returns {Model<T>} Complete model with fields, relationships, form, and states
 * @category Forms Utils
 */
export function newModel<T extends ModelMembers>(
	url: string,
	members: T,
): Model<T> {
	const fields: Record<string, Field<any>> = {};
	const relationships: Record<string, Relationship<any, any>> = {};
	for (const [key, member] of Object.entries(members)) {
		if (isRelationship(member)) {
			relationships[key] = member;
		} else {
			fields[key] = member;
		}
	}

	const fieldsMap = Object.entries(fields).reduce<
		Record<string, FieldAtom<any>>
	>((acc, [key, field]) => {
		acc[key] = field.valueAtom;
		return acc;
	}, {});

	return {
		...members, // this provides a direct access to each member, without writing "._fields" in between
		_URL: url,
		_id: atom(0),
		_fields: fields,
		_relationships: relationships,
		_form: formAtom(fieldsMap),
		_states: Object.values(fields).map((field) => field.stateAtom),
	} as unknown as Model<T>;
}

/**
 * Hook that returns the first validation error found across the given model's fields.
 * Returns null if no error.
 */
export function useModelValidationError(model: AnyModel) {
	const fieldErrors = Object.values(model._fields).map((field) =>
		useFieldValidationError(field),
	);

	return useMemo(() => {
		return fieldErrors.find((err) => err !== null) || null;
	}, [fieldErrors]);
}

// ------------------------------------------------------------------------------------------------
// Hooks / functions to work with models
// ------------------------------------------------------------------------------------------------

/**
 * An empty form configuration.
 * @category Forms Utils
 */
export const emptyForm = formAtom({});

/**
 * This hook function should reset a model, i.e. reset the form, and reset all the field states.
 * @param {AnyModel | null} model - The model object
 * @returns {void}
 * @category Forms Utils
 */
export function useResetModel(model: AnyModel | null) {
	const form = useForm(model?._form ?? (emptyForm as FormAtom<any>));
	const store = useStore();

	return useCallback(() => {
		if (!model) return;
		form.reset();
		model._states.forEach((stateAtom) => {
			store.set(stateAtom, (prev: FieldMeta<any>) => ({
				...prev,
				lastModified: null,
				lastSyncedVal: null,
			}));
		});
	}, [form, store, model]);
}

// ------------------------------------------------------------------------------------------------
// Moving the data of a model between a backend and the form atoms.
// The dirtiness of a model comes from form-atoms: a field is dirty when its value differs from its
// "initial value", which is set when loading the data, and moved forward after each successful save.
// ------------------------------------------------------------------------------------------------

type Store = ReturnType<typeof useStore>;

const ISODate = /^\d{4}-\d{2}-\d{2}T/;

const lowerFirst = (name: string) =>
	name.charAt(0).toLowerCase() + name.slice(1);

const toFieldValue = (field: Field<any>, raw: unknown) => {
	// the empty values can be omitted by the backend
	if (raw === undefined || raw === null) {
		return field.initialValue;
	}
	// dates travel as strings
	if (
		typeof raw === 'string' &&
		ISODate.test(raw) &&
		(field.initialValue === null || field.initialValue instanceof Date)
	) {
		return new Date(raw);
	}
	return raw;
};

// Sets the "synced" value of a field, i.e. its initial value, and returns the field's atoms
const setSynced = (store: Store, field: Field<any>, value: unknown) => {
	const atoms = store.get(field.valueAtom);
	store.set(atoms._initialValue, value);
	store.set(field.stateAtom, (prev) => ({
		...prev,
		lastModified: null,
		lastSyncedVal: value,
	}));
	return atoms;
};

/**
 * Loads an object, as returned by a backend, into the model's fields, and the data of its single-valued
 * relationships into the target models. The loaded values become the initial ones, so that the models
 * are not dirty afterwards. Keys are matched case-insensitively.
 * @category Forms Utils
 */
export function loadModelData<M extends AnyModel>(
	store: Store,
	model: M,
	data: ModelData<M> | null | undefined,
	visited: ReadonlySet<AnyModel> = new Set(),
) {
	const byKey = new Map(
		Object.entries(data ?? {}).map(([key, value]) => [
			key.toLowerCase(),
			value,
		]),
	);

	store.set(model._id, typeof data?.id === 'number' ? data.id : 0);

	for (const field of Object.values(model._fields)) {
		const value = toFieldValue(field, byKey.get(field.name.toLowerCase()));
		const atoms = setSynced(store, field, value);
		store.set(atoms.reset);
	}

	// a model is only loaded once per tree, in case of cycles
	const path = new Set(visited).add(model);
	for (const rel of Object.values(model._relationships)) {
		const nested = byKey.get(rel.name.toLowerCase());
		// the models hold 1 instance at a time, so they cannot hold the items of a list
		if (rel.multiple || !nested || typeof nested !== 'object') continue;
		if (!path.has(rel.target())) {
			loadModelData(
				store,
				rel.target(),
				nested as ModelData<AnyModel>,
				path,
			);
		}
	}
}

/**
 * The current values of the model's fields, by field name
 * @category Forms Utils
 */
export function getModelValues(store: Store, model: AnyModel) {
	const values: Record<string, unknown> = {};
	for (const field of Object.values(model._fields)) {
		values[field.name] = store.get(store.get(field.valueAtom).value);
	}
	return values;
}

// Whether the model, or any of the single-valued models it points to, has been changed
const isTreeDirty = (
	store: Store,
	model: AnyModel,
	visited: ReadonlySet<AnyModel> = new Set(),
): boolean => {
	const path = new Set(visited).add(model);
	return (
		store.get(store.get(model._form).dirty) ||
		Object.values(model._relationships).some(
			(rel) =>
				!rel.multiple &&
				!path.has(rel.target()) &&
				isTreeDirty(store, rel.target(), path),
		)
	);
};

/**
 * The object to send to a backend: the ID, and all the fields (an update replaces the whole object),
 * with their names starting with a lowercase letter.
 * The single-valued relationships are sent too, when they are required, loaded, or changed: as the full
 * object when it was changed or does not exist yet - so that it is created along with its parent - and
 * as its ID alone otherwise.
 * @category Forms Utils
 */
export function getModelPayload(
	store: Store,
	model: AnyModel,
	values = getModelValues(store, model),
	visited: ReadonlySet<AnyModel> = new Set(),
) {
	const payload: Record<string, unknown> = { id: store.get(model._id) };
	for (const [name, value] of Object.entries(values)) {
		payload[lowerFirst(name)] = value;
	}

	const path = new Set(visited).add(model);
	for (const rel of Object.values(model._relationships)) {
		const target: AnyModel = rel.target();
		// the models hold 1 instance at a time, so they cannot hold the items of a list
		if (rel.multiple || path.has(target)) continue;

		const id = store.get(target._id);
		const changed = isTreeDirty(store, target);
		if (id > 0 && !changed) {
			payload[lowerFirst(rel.name)] = { id };
		} else if (rel.required || id > 0 || changed) {
			payload[lowerFirst(rel.name)] = getModelPayload(
				store,
				target,
				undefined,
				path,
			);
		}
	}
	return payload;
}

/**
 * Makes the given values (by default the current ones) the initial ones, i.e. the model is not dirty anymore
 * @category Forms Utils
 */
export function markModelSaved(
	store: Store,
	model: AnyModel,
	values = getModelValues(store, model),
) {
	for (const field of Object.values(model._fields)) {
		setSynced(store, field, values[field.name]);
	}
}

/**
 * Hook telling whether any field of the model has been changed compared to its loaded (or last saved) value
 * @category Forms Utils
 */
export function useModelDirty(model: AnyModel) {
	const form = useAtomValue(model._form);
	return useAtomValue(form.dirty);
}

/**
 * Hook loading the given data into the model, each time the data changes
 * @category Forms Utils
 */
export function useLoadModel<M extends AnyModel>(
	model: M,
	data: ModelData<M> | null | undefined,
) {
	const store = useStore();

	useEffect(() => {
		if (data) {
			loadModelData(store, model, data);
		}
	}, [store, model, data]);
}

/**
 * What persisting a model returns
 * @category Forms Utils
 */
export type PersistResult = { ok: boolean; message?: string };

/**
 * @property persist - sends the payload of a model to the backend
 * @property onSaved - called for each model that was persisted, with the payload that was sent
 * @category Forms Utils
 */
export interface SaveModelsOptions {
	persist: (
		model: AnyModel,
		payload: Record<string, unknown>,
	) => Promise<PersistResult>;
	onSaved?: (model: AnyModel, payload: Record<string, unknown>) => void;
}

/**
 * Hook to save several models at once: 1 call to `persist` per model, and only for the dirty ones.
 * A model that fails to persist stays dirty, so that saving again only sends what's left.
 * The `models` array must be stable (e.g. defined at the module's level).
 * `save` returns the result of each call made, so nothing is returned when nothing was dirty.
 * @category Forms Utils
 */
export function useSaveModels(models: AnyModel[], options: SaveModelsOptions) {
	const store = useStore();
	const [saving, setSaving] = useState(false);

	// always using the latest options, even if they're given inline
	const optionsRef = useRef(options);
	optionsRef.current = options;

	const dirtyAtom = useMemo(
		() => atom((get) => models.some((model) => get(get(model._form).dirty))),
		[models],
	);
	const dirty = useAtomValue(dirtyAtom);

	const save = useCallback(async () => {
		const dirtyModels = models.filter((model) =>
			store.get(store.get(model._form).dirty),
		);
		if (dirtyModels.length === 0) return [];

		setSaving(true);
		try {
			return await Promise.all(
				dirtyModels.map(async (model) => {
					// what's sent is what's marked as saved, even if the user keeps typing meanwhile
					const values = getModelValues(store, model);
					const payload = getModelPayload(store, model, values);
					const result = await optionsRef.current.persist(model, payload);
					if (result.ok) {
						markModelSaved(store, model, values);
						optionsRef.current.onSaved?.(model, payload);
					}
					return result;
				}),
			);
		} finally {
			setSaving(false);
		}
	}, [models, store]);

	return { dirty, saving, save };
}

// ------------------------------------------------------------------------------------------------
// Saving models to a Goald-based backend, whichever the app (web, mobile)
// ------------------------------------------------------------------------------------------------

/**
 * What to save: a model, whose endpoint takes 1 object (e.g. the current user), or a model whose
 * endpoint is the generic update one, taking a list of objects.
 * @category Forms Utils
 */
export type SaveTarget = AnyModel | { model: AnyModel; list: true };

const targetModel = (target: SaveTarget) =>
	'list' in target ? target.model : target;

/**
 * @property put - the app's way to PUT a body to a Goald endpoint, returning the status and message
 * @property toastSuccess - the app's way to tell the user everything was saved
 * @property successTitle - the title of that success message
 * @property onSaved - called for each model that was persisted
 * @property onDone - called once everything was saved
 * @category Forms Utils
 */
export interface SaveGoaldModelsOptions {
	put: (url: string, body: unknown) => Promise<PersistResult>;
	toastSuccess: (title: string, message: string) => void;
	successTitle?: string;
	onSaved?: SaveModelsOptions['onSaved'];
	onDone?: () => void;
}

/**
 * Tells whether any field of these models is not valid.
 * By default, a field that has no value from the backend and was not typed in (e.g. the realm of the
 * current user, that is not shown) doesn't count, so that it doesn't block saving; with `strict`,
 * such empty fields are validated too, e.g. to check that some data is complete.
 * The `models` array must be stable, since it determines the number of hooks.
 * @category Forms Utils
 */
export function useModelsInvalid(models: AnyModel[], strict?: boolean, details?: boolean) {
	const errors = models
		.flatMap((model) => Object.values(model._fields))
		.map((field) => {
			const error = useFieldValidationError(field, details);
			const [{ lastSyncedVal, lastModified }] = useFieldMeta(field);
			const empty = lastSyncedVal === null || lastSyncedVal === '';
			return !strict && empty && lastModified === null ? null : error;
		});

	return errors.some((error) => error !== null);
}

/**
 * Saves the dirty models, with 1 PUT per model, notifying the user once everything was saved.
 * `invalid` tells whether any field of these models is not valid.
 * The `targets` array must be stable (e.g. defined at the module's level).
 * @category Forms Utils
 */
export function useSaveGoaldModels(
	targets: SaveTarget[],
	options: SaveGoaldModelsOptions,
) {
	const models = useMemo(() => targets.map(targetModel), [targets]);
	const lists = useMemo(
		() => new Set(targets.filter((t) => 'list' in t).map(targetModel)),
		[targets],
	);

	const optionsRef = useRef(options);
	optionsRef.current = options;

	const persist = useCallback<SaveModelsOptions['persist']>(
		(model, payload) =>
			optionsRef.current.put(model._URL, lists.has(model) ? [payload] : payload),
		[lists],
	);

	const invalid = useModelsInvalid(models);

	const { dirty, saving, save } = useSaveModels(models, {
		persist,
		onSaved: (model, payload) => optionsRef.current.onSaved?.(model, payload),
	});

	const saveAndNotify = useCallback(async () => {
		const results = await save();
		const allSaved = results.every((result) => result.ok);
		if (results.length > 0 && allSaved) {
			const { toastSuccess, successTitle, onDone } = optionsRef.current;
			const messages = [...new Set(results.map((r) => r.message))].filter(
				Boolean,
			);
			toastSuccess(successTitle ?? 'Changes saved', messages.join('\n'));
			onDone?.();
		}
		return allSaved;
	}, [save]);

	return { dirty, saving, invalid, save: saveAndNotify };
}
