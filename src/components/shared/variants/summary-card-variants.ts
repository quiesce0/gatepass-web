import { cva } from "class-variance-authority";

export const cardVariants = cva(
	[
		"group relative min-w-0 gap-0 overflow-hidden rounded-lg shadow-none",
		"transition-[border-color,box-shadow] duration-200",
		"hover:border-(--tone)/30 hover:shadow-xs",
		"before:absolute before:inset-y-2.5 before:left-0 before:w-[3px] before:rounded-r-full before:bg-(--tone)",
		"after:pointer-events-none after:absolute after:-top-6 after:-right-6 after:size-16 after:rounded-full after:bg-(--tone) after:opacity-[0.07] after:blur-xl",
	],
	{
		variants: {
			tone: {
				default: "[--tone:var(--muted-foreground)] before:opacity-40",
				success: "[--tone:var(--color-emerald-800)]",
				warning: "[--tone:var(--color-amber-500)]",
				destructive: "[--tone:var(--destructive)]",
			},
			size: {
				sm: "px-3 py-2.5",
				md: "px-3.5 py-3",
			},
		},
		defaultVariants: { tone: "default", size: "md" },
	},
);

export const valueVariants = cva(
	"truncate font-semibold leading-none tracking-tight tabular-nums text-foreground",
	{
		variants: {
			size: {
				sm: "text-lg",
				md: "text-xl",
			},
		},
		defaultVariants: { size: "md" },
	},
);
