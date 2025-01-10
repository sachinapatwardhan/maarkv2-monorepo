export class FilterCriteria {
  field?: string;
  operator?: 'eq' | 'ne' | 'lt' | 'lte' | 'gt' | 'gte' | 'like' | 'in';
  value?: any;
  combine?: 'and' | 'or';
}

export class PropertyFilter {
  name?: string;
  value?: any;
}
