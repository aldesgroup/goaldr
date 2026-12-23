import { type ReactNode, useEffect } from 'react';
import { useAuth, useAuthProvider } from './useAuth';

// Renders its children only for a signed-in user; otherwise, sends the visitor to the sign-in / sign-up flow
export function RequireAuth(props: { children: ReactNode }) {
	const provider = useAuthProvider();
	const { status } = useAuth();

	useEffect(() => {
		if (provider && status === 'anonymous') {
			// opening the sign-in flow for anonymous users
			provider.signIn().catch(console.error);
		}
	}, [provider, status]);

	return status === 'authenticated' ? props.children : null;
}
