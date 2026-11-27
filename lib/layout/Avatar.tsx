import { CircleUser, LogIn, LogOut } from 'lucide-react';
import { useState } from 'react';
import { useAuth, useAuthProvider } from '../auth';
import { Label } from '../base';
import { Button } from '../ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '../ui/dropdown-menu';

export function Avatar() {
	const [avatarOpen, setAvatarOpen] = useState(false);
	const { status, account, user, userError } = useAuth();
	const authProvider = useAuthProvider();

	// the application has no authentication
	if (!authProvider) return null;

	const userName =
		(typeof user?.name === 'string' && user.name) ||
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
				{status === 'authenticated' ? (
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
						disabled={status === 'loading'}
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
