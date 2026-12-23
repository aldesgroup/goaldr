import { useNavigate } from '@tanstack/react-router';
import { atom, getDefaultStore, useAtomValue } from 'jotai';
import {
	createContext,
	createElement,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useRef,
} from 'react';
import type { singleGoaldResponse } from '../carots';
import type { CurrentUserAsType } from '../models';
import { getGoaldrConfig } from '../settings';
import { showToast } from '../ui/showToast';
import {
	type AuthAccount,
	type AuthProvider,
	SessionExpiredError,
} from './provider';

// The authentication state of the app, including the current user and any errors encountered while fetching it
export interface AuthState {
	// loading: the return from the flow is being handled, anonymous: nobody is signed in, authenticated: somebody is
	status: 'loading' | 'anonymous' | 'authenticated';
	account: AuthAccount | null;
	// the user returned by the backend, available once the call to the current user endpoint succeeded
	user: CurrentUserAsType | null;
	userError: string | null;
}

export const CurrentUserPath = '/rest/currentuser';

const authAtom = atom<AuthState>({
	status: 'loading',
	account: null,
	user: null,
	userError: null,
});

const store = getDefaultStore();
const setState = (patch: Partial<AuthState>) =>
	store.set(authAtom, { ...store.get(authAtom), ...patch });

// Signs the user out of this app, without leaving the page, when the session is lost: the token can't be
// refreshed anymore, or the current user can't be retrieved. The user is told why.
const endSession = async (reason: string) => {
	if (store.get(authAtom).status !== 'authenticated') return;
	setState({ status: 'anonymous', account: null, user: null, userError: null });
	showToast('warning', reason);
	try {
		await activeProvider?.signOut({ local: true });
	} catch (e) {
		console.error(e);
	}
};

const SessionExpiredMessage = 'Your session has expired, please sign in again';

// Gets the current user from the backend, which is expected to create it if it does not exist yet.
// With `keepCurrent`, the user we already have stays available meanwhile, e.g. when refreshing it after a save,
// and failing to refresh it is not a reason to sign out. Otherwise, without a user, the session is ended.
export const loadCurrentUser = async (
	provider: AuthProvider,
	options: { keepCurrent?: boolean } = {},
) => {
	setState(
		options.keepCurrent ? { userError: null } : { user: null, userError: null },
	);
	try {
		const token = await provider.getAccessToken();
		const response = await fetch(getGoaldrConfig().ApiURL + CurrentUserPath, {
			headers: { Authorization: `Bearer ${token}` },
		});
		if (!response.ok) {
			throw new Error(`Error ${response.status} (${response.statusText})`);
		}
		const result =
			(await response.json()) as singleGoaldResponse<CurrentUserAsType>;
		setState({ user: result.object });
	} catch (e) {
		console.error(e);
		if (e instanceof SessionExpiredError) {
			await endSession(SessionExpiredMessage);
		} else if (options.keepCurrent) {
			setState({ userError: e instanceof Error ? e.message : String(e) });
		} else {
			await endSession(
				'Unable to retrieve your user information, you have been signed out',
			);
		}
	}
};

const started = new WeakSet<AuthProvider>();

// The provider of the running authentication, so that code living outside of React can get the token
let activeProvider: AuthProvider | undefined;

// Authorization headers for a call to the backend: empty when nobody is signed in, so that anonymous calls keep working
export const getAuthHeaders = async (): Promise<Record<string, string>> => {
	if (!activeProvider || store.get(authAtom).status !== 'authenticated') {
		return {};
	}
	try {
		return { Authorization: `Bearer ${await activeProvider.getAccessToken()}` };
	} catch (e) {
		if (!(e instanceof SessionExpiredError)) throw e;
		await endSession(SessionExpiredMessage);
		return {};
	}
};

// How often the token is renewed while the app is open. Well below the token lifetime (about 1 hour),
// as the provider only goes to the network when the cached token is close to its expiry.
const RenewalIntervalMs = 10 * 60 * 1000;

// Keeps the token fresh in the background, so that the session never lapses while the app is open or
// when the user comes back to it (browsers throttle timers in hidden tabs, hence the visibility listener).
// When the session can no longer be renewed, the user is signed out; other failures (e.g. being offline) are
// temporary, and the renewal will be attempted again.
const startTokenRenewal = (provider: AuthProvider) => {
	const renew = () => {
		if (store.get(authAtom).status !== 'authenticated') return;
		provider.getAccessToken().catch((e) => {
			if (e instanceof SessionExpiredError) {
				void endSession(SessionExpiredMessage);
			} else {
				console.warn(
					'Token renewal failed',
					e instanceof Error ? e.message : e,
				);
			}
		});
	};
	setInterval(renew, RenewalIntervalMs);
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'visible') renew();
	});
	window.addEventListener('online', renew);
};

// Handles the return of the sign-in / sign-up flow, then retrieves the current user. Safe to call many times.
export async function startAuth(provider: AuthProvider) {
	if (started.has(provider)) return;
	started.add(provider);
	activeProvider = provider;
	try {
		const account = await provider.init();
		if (!account) {
			setState({ status: 'anonymous', account: null });
			return;
		}
		setState({ status: 'authenticated', account });
		startTokenRenewal(provider);
		await loadCurrentUser(provider);
	} catch (e) {
		console.error(e);
		setState({ status: 'anonymous', account: null });
	}
}

const AuthProviderContext = createContext<AuthProvider | undefined>(undefined);

// Makes the given provider available to the components below, and starts the authentication.
// Without a provider, the application has no authentication.
export function AuthContextProvider(props: {
	provider?: AuthProvider | undefined;
	children: ReactNode;
}) {
	const { provider } = props;

	const navigate = useNavigate();
	const { status } = useAuth();
	const previousStatus = useRef(status);

	useEffect(() => {
		if (provider) void startAuth(provider);
	}, [provider]);

	// when the session is lost, the user leaves the page he was on, which may need him to be signed in
	useEffect(() => {
		if (previousStatus.current === 'authenticated' && status === 'anonymous') {
			void navigate({ to: '/' });
		}
		previousStatus.current = status;
	}, [status, navigate]);

	return createElement(
		AuthProviderContext.Provider,
		{ value: provider },
		props.children,
	);
}

// The provider chosen by the application, if any
export const useAuthProvider = () => useContext(AuthProviderContext);

export const useAuth = () => useAtomValue(authAtom);

// A function to get the current user again from the backend, e.g. after it was modified; the backend can
// have changed more than what was sent (e.g. the company found from its number)
export const useReloadCurrentUser = () => {
	const provider = useAuthProvider();
	return useCallback(() => {
		if (provider) void loadCurrentUser(provider, { keepCurrent: true });
	}, [provider]);
};
