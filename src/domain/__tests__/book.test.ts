import { createEmptyBook } from '../book';

describe('Book domain', () => {
  it('creates an empty book', () => {
    const book = createEmptyBook('123', 'My Book');
    expect(book.id).toBe('123');
    expect(book.title).toBe('My Book');
  });
});
