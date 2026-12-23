// import { GoogleTagManager } from "../monitoring/GoogleTagManager";
// import { Hotjar } from "../monitoring/Hotjar";
import type { ReactNode } from 'react';
import { AuthContextProvider, type AuthProvider } from '../auth';
import type { MenuProps } from '../navigation';
import { Toaster } from '../ui/toast';
import type { AvatarProps } from './Avatar';
import { Footer } from './Footer';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface ApplicationProps {
	children: ReactNode;
	name: string;
	menu: MenuProps;
	logo: React.ReactNode;
	// the authentication provider (e.g. createAzureAuthProvider(...)); without it, the app has no authentication
	auth?: AuthProvider;
	// the user's menu: the profile, and more entries; shown when the app has an authentication
	avatar: AvatarProps;
	// hotjarID?: string;
	// gtmID?: string;
}

export function Application(props: ApplicationProps) {
	return (
		<AuthContextProvider provider={props.auth}>
			<div className="flex min-h-screen flex-col">
				<Header name={props.name} menu={props.menu} avatar={props.avatar} />
				<div className="flex flex-1">
					<Sidebar menu={props.menu} logo={props.logo} />
					<main className="flex-1">{props.children}</main>
				</div>
				<Footer />
				<Toaster />
				{/* <Hotjar hotjarID={props.hotjarID} /> */}
				{/* <GoogleTagManager gtmID={props.gtmID} /> */}
			</div>
		</AuthContextProvider>
	);
}
