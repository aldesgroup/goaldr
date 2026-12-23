import { createContext, type ReactNode, useContext } from 'react';
import { cn } from '../base';

const FormGridContext = createContext(false);

// Two-column label/value grid; fields inside it align automatically,
// and nested grids share the columns of their parent.
export function FormGrid(props: { children?: ReactNode; className?: string }) {
	// nested in another grid: share its columns, so that all the labels align
	const nested = useContext(FormGridContext);
	return (
		<FormGridContext value={true}>
			<div
				className={cn(
					'grid items-center',
					nested
						? 'col-span-full grid-cols-subgrid gap-y-3'
						: 'grid-cols-[auto_1fr] gap-x-4 gap-y-3',
					props.className,
				)}
			>
				{props.children}
			</div>
		</FormGridContext>
	);
}

/** An explicit `grid` prop wins over the context; undefined follows the parent. */
export function useFormGrid(grid?: boolean) {
	const inGrid = useContext(FormGridContext);
	return grid ?? inGrid;
}
