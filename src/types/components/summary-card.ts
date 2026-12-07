import type { VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import type { cardVariants } from "@/components/shared/variant/summary-card";

export interface SummaryCardProps extends VariantProps<typeof cardVariants> {
	label: string;
	value: ReactNode;
	description?: ReactNode;
	icon?: ReactNode;
	className?: string;
}
