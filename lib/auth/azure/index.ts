import {
	type AccountInfo,
	InteractionRequiredAuthError,
	PublicClientApplication,
} from '@azure/msal-browser';
import type { AuthAccount, AuthProvider } from '../provider';

export interface AzureAuthOptions {
	// the Entra External ID tenant ID
	tenantID: string;
	// the ciamlogin.com subdomain of the tenant
	subdomain: string;
	// the client ID of the app registration of the web app
	clientID: string;
	// the token sent to the backend. "id" (default) only proves the identity of the user, the audience being
	// this web app's client ID: it needs no API registration. "access" needs apiScopes.
	tokenType?: 'id' | 'access';
	// the scopes of the API exposed by the backend's app registration (e.g. "api://<client-id>/access"),
	// required when tokenType is "access"
	apiScopes?: string[];
}

const loginScopes = ['openid', 'profile', 'email'];

const toAccount = (account: AccountInfo): AuthAccount => ({
	id: account.homeAccountId,
	name: account.name,
	email: account.username,
});

export function createAzureAuthProvider(
	options: AzureAuthOptions,
): AuthProvider {
	// the MSAL client is created lazily, so that merely creating the provider has no side effect
	const tokenType = options.tokenType ?? 'id';
	const apiScopes = options.apiScopes ?? [];
	let client: PublicClientApplication | undefined;
	let ready: Promise<AuthAccount | null> | undefined;

	const getClient = () => {
		if (client) return client;
		const host = `${options.subdomain}.ciamlogin.com`;
		client = new PublicClientApplication({
			auth: {
				clientId: options.clientID,
				authority: `https://${host}/${options.tenantID}`,
				knownAuthorities: [host],
				redirectUri: window.location.origin,
				postLogoutRedirectUri: window.location.origin,
			},
			// persisted, so that the session survives closing the tab or the browser
			cache: { cacheLocation: 'localStorage' },
		});
		return client;
	};

	const init = () => {
		ready ??= (async () => {
			const msal = getClient();
			await msal.initialize();
			try {
				const result = await msal.handleRedirectPromise();
				if (result?.account) {
					msal.setActiveAccount(result.account);
					return toAccount(result.account);
				}
			} catch (e) {
				// a failed redirect must not leave the user stuck on the error hash
				console.error(
					'Authentication redirect failed',
					e instanceof Error ? e.message : e,
				);
				history.replaceState(null, '', window.location.pathname);
			}
			const account =
				msal.getActiveAccount() ?? msal.getAllAccounts()[0] ?? null;
			if (!account) return null;
			msal.setActiveAccount(account);
			return toAccount(account);
		})();
		return ready;
	};

	return {
		init,

		// sign-in and sign-up share the same Entra External ID page
		signIn: async () => {
			await init();
			await getClient().loginRedirect({
				scopes: [...loginScopes, ...apiScopes],
				redirectStartPage: window.location.href,
			});
		},

		signOut: async () => {
			await init();
			const msal = getClient();
			const account = msal.getActiveAccount();
			await msal.logoutRedirect({
				...(account && { account }),
				postLogoutRedirectUri: window.location.href,
			});
		},

		getAccessToken: async (getOptions) => {
			await init();
			const msal = getClient();
			const account = msal.getActiveAccount();
			if (!account) throw new Error('No signed-in user');
			if (tokenType === 'access' && apiScopes.length === 0) {
				throw new Error(
					'apiScopes must be configured when tokenType is "access"',
				);
			}
			const scopes = tokenType === 'access' ? apiScopes : loginScopes;

			try {
				const result = await msal.acquireTokenSilent({ scopes, account });
				return tokenType === 'access' ? result.accessToken : result.idToken;
			} catch (e) {
				if (
					e instanceof InteractionRequiredAuthError &&
					getOptions?.interactive !== false
				) {
					// the session expired: the user goes through the flow again, and comes back here
					await msal.acquireTokenRedirect({
						scopes,
						account,
						redirectStartPage: window.location.href,
					});
				}
				throw e;
			}
		},
	};
}
