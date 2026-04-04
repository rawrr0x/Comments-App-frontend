export type SortField = 'name' | 'email' | 'createdAt';

export type SortOrder = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  order: SortOrder;
}
