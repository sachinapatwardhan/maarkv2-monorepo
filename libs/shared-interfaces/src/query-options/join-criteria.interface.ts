export interface JoinCriteria {
    relation: string; // Related table or entity
    alias: string;    // Alias for the relation
    type?: 'inner' | 'left'; // Join type (default is 'inner')
  }