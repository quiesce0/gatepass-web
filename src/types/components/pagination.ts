import type { PaginatedResponse } from "@/types/api/common";

export interface PaginationProps {
	meta: PaginatedResponse<unknown>["meta"];
	onPageChange: (page: number) => void;
	siblingCount?: number;
}

export type PageItem = number | "ellipsis-start" | "ellipsis-end";
