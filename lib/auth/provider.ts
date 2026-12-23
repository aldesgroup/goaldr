// The account of the signed-in user, as known by the auth provider
export interface AuthAccount {
	id: string;
	name?: string | undefined;
	email?: string | undefined;
}

// Implement this interface to plug any authentication provider (Azure, Auth0, Keycloak, ...) into GoaldR.
// The provider is chosen by the application, and given to <Application auth={...} />.
export interface AuthProvider {
	// Initialises the provider and handles the return from the sign-in / sign-up flow, if any.
	// Resolves with the signed-in account, or null if nobody is signed in. Must be safe to call many times.
	init(): Promise<AuthAccount | null>;
	// Starts the sign-in / sign-up flow. The user is expected to come back to the page he left.
	signIn(): Promise<void>;
	// Signs the user out, going through the provider's sign-out page. With local, the session is only forgotten
	// by this app, without any redirection: this is how the user is signed out when the session is lost.
	signOut(options?: { local?: boolean }): Promise<void>;
	// Returns a valid token to authenticate the calls to the backend, refreshing it when needed.
	// Must reject with a SessionExpiredError when the session can't be renewed, so that the user gets signed out;
	// any other error (e.g. network) is considered temporary.
	getAccessToken(): Promise<string>;
}

// Thrown by a provider when the token can't be refreshed anymore, and only the user signing in again can fix it
export class SessionExpiredError extends Error {
	constructor(message = 'Your session has expired') {
		super(message);
		this.name = 'SessionExpiredError';
	}
}
