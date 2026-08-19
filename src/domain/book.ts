export interface Book {
  id: string;
  title: string;
}

export function createEmptyBook(id: string, title: string): Book {
  return { id, title };
}
