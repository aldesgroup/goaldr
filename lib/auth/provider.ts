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
	// Signs the user out
	signOut(): Promise<void>;
	// Returns a valid token to authenticate the calls to the backend, refreshing it when needed.
	// When the session cannot be renewed silently, the user is sent through the sign-in flow, unless
	// interactive is false: then the call just fails, which suits renewals happening in the background.
	getAccessToken(options?: { interactive?: boolean }): Promise<string>;
}
