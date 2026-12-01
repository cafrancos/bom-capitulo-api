import { Book, BookDimensions } from './book.entity';

// Livro como o site e o chatbot o veem: autor, editora e categorias pelo nome, com o valor de venda
export interface CatalogBook {
  id: number;
  title: string;
  author: string;
  category: string;        // categoria principal (a primeira do cadastro)
  categories: string[];    // RN0012 - todas as categorias do livro
  year: number;
  publisher: string;
  edition: string;
  isbn: string;
  pageCount: number;
  synopsis: string;
  dimensions: BookDimensions;
  pricingGroup: string;
  price: number;
  barcode: string;
}

// Categorias na ordem do cadastro: a principal primeiro
export function orderedCategories(book: Book): string[] {
  const names = (book.categories ?? []).map(category => category.name).sort((a, b) => a.localeCompare(b));
  return book.mainCategory && names.includes(book.mainCategory)
    ? [book.mainCategory, ...names.filter(name => name !== book.mainCategory)]
    : names;
}

// Só livros com valor de venda (com entrada em estoque) entram no catálogo
export function toCatalogBook(book: Book): CatalogBook | null {
  if (book.price === null || !book.author || !book.publisher || !book.pricingGroup) return null;
  const categories = orderedCategories(book);
  return {
    id: book.id,
    title: book.title,
    author: book.author.name,
    category: categories[0] ?? '',
    categories,
    year: book.year,
    publisher: book.publisher.name,
    edition: book.edition,
    isbn: book.isbn,
    pageCount: book.pageCount,
    synopsis: book.synopsis,
    dimensions: book.dimensions,
    pricingGroup: book.pricingGroup.name,
    price: book.price,
    barcode: book.barcode,
  };
}
