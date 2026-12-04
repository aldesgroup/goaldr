import { atom, getDefaultStore, useAtomValue } from 'jotai';
import {
	createContext,
	createElement,
	type ReactNode,
	useContext,
	useEffect,
} from 'react';
import { getGoaldrConfig } from '../settings';
import type { singleGoaldResponse } from '../utils/http';
import type { AuthAccount, AuthProvider } from './provider';

// The user as returned by the backend; its shape is owned by the backend
export type CurrentUser = Record<string, unknown>;

export interface AuthState {
	// loading: the return from the flow is being handled, anonymous: nobody is signed in, authenticated: somebody is
	status: 'loading' | 'anonymous' | 'authenticated';
	account: AuthAccount | null;
	// the user returned by the backend, available once the call to the current user endpoint succeeded
	user: CurrentUser | null;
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

// Gets the current user from the backend, which is expected to create it if it does not exist yet
export const loadCurrentUser = async (provider: AuthProvider) => {
	setState({ user: null, userError: null });
	try {
		const token = await provider.getAccessToken();
		const response = await fetch(getGoaldrConfig().ApiURL + CurrentUserPath, {
			headers: { Authorization: `Bearer ${token}` },
		});
		if (!response.ok) {
			throw new Error(`Error ${response.status} (${response.statusText})`);
		}
		const result = (await response.json()) as singleGoaldResponse<CurrentUser>;
		setState({ user: result.object });
	} catch (e) {
		console.error(e);
		setState({ userError: e instanceof Error ? e.message : String(e) });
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
	return { Authorization: `Bearer ${await activeProvider.getAccessToken()}` };
};

// How often the token is renewed while the app is open. Well below the token lifetime (about 1 hour),
// as the provider only goes to the network when the cached token is close to its expiry.
const RenewalIntervalMs = 10 * 60 * 1000;

// Keeps the token fresh in the background, so that the session never lapses while the app is open or
// when the user comes back to it (browsers throttle timers in hidden tabs, hence the visibility listener).
// It never redirects: when the session can no longer be renewed, the next real call goes through the sign-in flow.
const startTokenRenewal = (provider: AuthProvider) => {
	const renew = () => {
		provider.getAccessToken({ interactive: false }).catch((e) => {
			console.warn('Token renewal failed', e instanceof Error ? e.message : e);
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

	useEffect(() => {
		if (provider) void startAuth(provider);
	}, [provider]);

	return createElement(
		AuthProviderContext.Provider,
		{ value: provider },
		props.children,
	);
}

// The provider chosen by the application, if any
export const useAuthProvider = () => useContext(AuthProviderContext);

export const useAuth = () => useAtomValue(authAtom);
