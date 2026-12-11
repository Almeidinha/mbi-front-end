/** Stable paginated envelope returned by list endpoints (mirrors backend PageResult). */
export interface PageResult<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
