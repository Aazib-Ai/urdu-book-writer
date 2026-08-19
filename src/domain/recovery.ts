export interface JournalEntry {
  id: string;
  timestamp: number;
  operationType: string;
  aggregateId: string;
  preState: unknown;
  postState: unknown;
}
