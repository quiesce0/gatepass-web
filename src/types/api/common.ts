export interface PaginationParams {
	page?: number;
	perPage?: number;
}

export interface Links {
	first: string;
	last: string;
	prev: string | null;
	next: string | null;
}

export interface Meta {
	current_page: number;
	per_page: number;
	total: number;
	last_page: number;
}

export interface ResourceResponse<T> {
	data: T;
}

export interface PaginatedResponse<T, S = never> {
	data: T[];
	links: Links;
	meta: Meta;
	summary?: S;
}

export interface ValidationErrorBody {
	message: string;
	errors?: Record<string, string[]>;
}
