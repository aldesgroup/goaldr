import { useNavigate } from '@tanstack/react-router';
import { CircleUser, LogIn, LogOut, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { useAuth, useAuthProvider } from '../auth';
import { Label } from '../base';
import type { AppRoute } from '../navigation';
import { Button } from '../ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '../ui/dropdown-menu';

// An entry of the menu shown to a signed-in user, below the profile
export type AvatarEntry = {
	label: string;
	icon?: LucideIcon;
	route: AppRoute;
};

export type AvatarProps = {
	// where the user's profile lives
	profileRoute: AppRoute;
	// more entries, shown between the profile and the sign-out action
	entries?: AvatarEntry[];
};

export function Avatar({ profileRoute, entries = [] }: AvatarProps) {
	const [avatarOpen, setAvatarOpen] = useState(false);
	const { status, account, user, userError } = useAuth();
	const authProvider = useAuthProvider();
	const navigate = useNavigate();

	// the application has no authentication
	if (!authProvider) return null;

	// the signed-in set of entries needs the user's info too; otherwise the user can only sign in
	const signedIn = status === 'authenticated' && user !== null;

	const userName =
		(typeof user?.fullName === 'string' && user.fullName) ||
		account?.name ||
		account?.email;

	return (
		<DropdownMenu open={avatarOpen} onOpenChange={setAvatarOpen}>
			<DropdownMenuTrigger
				render={
					<Button className="bg-devotion-action sm:bg-devotion-white hover:bg-devotion-action-hover m-0 flex h-12 gap-2 p-2 text-base font-bold sm:px-0">
						<CircleUser className="sm:text-devotion-action size-5" />
						<span className="sr-only">Toggle user menu</span>
					</Button>
				}
			/>
			<DropdownMenuContent className="flex min-w-48 flex-col gap-1.5 py-2">
				{signedIn ? (
					<>
						{userName && (
							<div className="px-2 py-1 text-sm font-medium">{userName}</div>
						)}
						{userError && (
							<Label
								value="Unable to retrieve your user information"
								className="px-2 text-sm text-red-600"
							/>
						)}
						<DropdownMenuItem
							className="flex gap-2"
							onClick={() => void navigate({ to: profileRoute })}
						>
							<CircleUser className="size-5" />
							<Label value="My profile" className="text-base font-normal" />
						</DropdownMenuItem>
						{entries.map(({ label, icon: Icon, route }) => (
							<DropdownMenuItem
								key={route}
								className="flex gap-2"
								onClick={() => void navigate({ to: route })}
							>
								{Icon && <Icon className="size-5" />}
								<Label value={label} className="text-base font-normal" />
							</DropdownMenuItem>
						))}
						<DropdownMenuItem
							className="flex gap-2 text-red-600"
							onClick={() => void authProvider.signOut()}
						>
							<LogOut className="size-5" />
							<Label value="Sign out" className="text-base font-normal" />
						</DropdownMenuItem>
					</>
				) : (
					<DropdownMenuItem
						className="text-devotion-action flex gap-2"
						disabled={status !== 'anonymous'}
						onClick={() => void authProvider.signIn()}
					>
						<LogIn className="size-5" />
						<Label
							value="Sign in / Sign up"
							className="text-base font-normal"
						/>
					</DropdownMenuItem>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
