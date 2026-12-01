import { BookDimensions } from './book.entity';
import { CatalogBook } from './catalog-book';
import { EXTRA_BOOK_SEED } from './book-catalog-extra';

// Script de implantação (RNF0013): registros das tabelas de domínio e livros iniciais do catálogo.
// Os livros e as entradas de estoque são os mesmos do front (mocks/books.ts e mocks/stockEntry.ts), com os mesmos
// códigos, então os pedidos já gravados continuam apontando para o livro certo.

export const PRICING_GROUPS = [
  { name: 'Padrão', marginPercent: 30 },
  { name: 'Promocional', marginPercent: 15 },
];

export const CATEGORIES = [
  'Ficção', 'Suspense', 'Finanças', 'Autoajuda', 'Clássico', 'Romance', 'Fantasia', 'Biografia', 'Infantil', 'Terror',
];

export const SUPPLIERS = [
  { name: 'Distribuidora ABC', email: 'contato@abc.com' },
  { name: 'Editora Fornecedora XYZ', email: 'vendas@xyz.com' },
];

// RN0015/RN0016/RN0017 - categorias de inativação e de ativação
export const INACTIVATION_CATEGORIES = ['FORA DE MERCADO', 'Edição esgotada na editora', 'Erro de cadastro', 'Produto descontinuado', 'Outros'];
export const ACTIVATION_CATEGORIES = ['Reposição de estoque', 'Retorno ao mercado', 'Correção de cadastro', 'Outros'];

export interface BookSeed {
  id: number;
  title: string;
  author: string;
  categories: string[];
  year: number;
  publisher: string;
  edition: string;
  isbn: string;
  pageCount: number;
  synopsis: string;
  dimensions: BookDimensions;
  pricingGroup: string;
  barcode: string;
  entries: { quantity: number; costValue: number; supplier: string; entryDate: string }[];
}

const ABC = 'Distribuidora ABC';
const XYZ = 'Editora Fornecedora XYZ';

// Os 12 livros iniciais (os mesmos do front e dos pedidos já gravados)
const INITIAL_BOOKS: BookSeed[] = [
  {
    id: 1, title: 'The Great Gatsby', categories: ['Ficção'], year: 1925, author: 'F. Scott Fitzgerald',
    publisher: "Charles Scribner's Sons", edition: '1st', isbn: '9780743273565', pageCount: 180,
    synopsis: 'Na Era do Jazz, o misterioso milionário Jay Gatsby dá festas grandiosas na esperança de reconquistar Daisy Buchanan, seu amor do passado.',
    dimensions: { height: 20.3, width: 13.3, weight: 0.5, depth: 2.5 }, pricingGroup: 'Padrão', barcode: '9780743273565',
    entries: [{ quantity: 10, costValue: 25, supplier: ABC, entryDate: '2024-01-15' }],
  },
  {
    id: 2, title: 'To Kill a Mockingbird', categories: ['Ficção'], year: 1960, author: 'Harper Lee',
    publisher: 'J.B. Lippincott & Co.', edition: '1st', isbn: '9780061120084', pageCount: 281,
    synopsis: 'No sul dos Estados Unidos, a menina Scout acompanha o pai, um advogado, na defesa de um homem negro acusado injustamente, numa história sobre racismo e infância.',
    dimensions: { height: 21.5, width: 14.0, weight: 0.6, depth: 2.5 }, pricingGroup: 'Padrão', barcode: '9780061120084',
    entries: [{ quantity: 5, costValue: 18, supplier: XYZ, entryDate: '2024-02-01' }],
  },
  {
    id: 3, title: 'Verity', categories: ['Suspense'], year: 2018, author: 'Colleen Hoover',
    publisher: 'Editora Novo Conceito', edition: '1ª', isbn: '9788556381161', pageCount: 336,
    synopsis: 'Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido.',
    dimensions: { height: 21, width: 14, weight: 0.4, depth: 2.2 }, pricingGroup: 'Padrão', barcode: '9788556381161',
    entries: [{ quantity: 15, costValue: 28, supplier: ABC, entryDate: '2026-02-10' }],
  },
  {
    id: 4, title: 'A Cabeça do Santo', categories: ['Ficção'], year: 2014, author: 'Socorro Acioli',
    publisher: 'Companhia das Letras', edition: '1ª', isbn: '9788535925271', pageCount: 216,
    synopsis: 'Um jovem descobre o dom de ouvir as preces das mulheres para Santo Antônio, numa jornada pelo sertão do Ceará.',
    dimensions: { height: 21, width: 14, weight: 0.3, depth: 1.5 }, pricingGroup: 'Padrão', barcode: '9788535925271',
    entries: [{ quantity: 22, costValue: 22, supplier: XYZ, entryDate: '2026-01-20' }],
  },
  {
    id: 5, title: 'Nunca Minta', categories: ['Suspense'], year: 2022, author: 'Freida McFadden',
    publisher: 'Editora Arqueiro', edition: '1ª', isbn: '9786555653210', pageCount: 320,
    synopsis: 'Um thriller que entrelaça passado e presente em uma história repleta de mistérios e revelações surpreendentes.',
    dimensions: { height: 21, width: 14, weight: 0.4, depth: 2.1 }, pricingGroup: 'Padrão', barcode: '9786555653210',
    entries: [{ quantity: 18, costValue: 26, supplier: ABC, entryDate: '2026-03-05' }],
  },
  {
    id: 6, title: 'A Empregada', categories: ['Suspense'], year: 2021, author: 'Freida McFadden',
    publisher: 'Editora Arqueiro', edition: '1ª', isbn: '9786555651889', pageCount: 352,
    synopsis: 'Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo.',
    dimensions: { height: 21, width: 14, weight: 0.4, depth: 2.3 }, pricingGroup: 'Padrão', barcode: '9786555651889',
    entries: [{ quantity: 12, costValue: 27, supplier: ABC, entryDate: '2026-02-18' }],
  },
  {
    id: 7, title: 'A Psicologia Financeira', categories: ['Finanças'], year: 2020, author: 'Morgan Housel',
    publisher: 'Harper Collins', edition: '1ª', isbn: '9788595085163', pageCount: 256,
    synopsis: 'Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças.',
    dimensions: { height: 21, width: 14, weight: 0.35, depth: 1.8 }, pricingGroup: 'Promocional', barcode: '9788595085163',
    entries: [{ quantity: 9, costValue: 32, supplier: XYZ, entryDate: '2026-01-15' }],
  },
  {
    id: 8, title: 'A Biblioteca da Meia-Noite', categories: ['Ficção'], year: 2020, author: 'Matt Haig',
    publisher: 'Editora Bertrand Brasil', edition: '1ª', isbn: '9786559620915', pageCount: 288,
    synopsis: 'Entre a vida e a morte existe uma biblioteca, e cada livro nela dá a chance de experimentar como teria sido viver de outra forma.',
    dimensions: { height: 21, width: 14, weight: 0.35, depth: 2.0 }, pricingGroup: 'Padrão', barcode: '9786559620915',
    entries: [{ quantity: 14, costValue: 24, supplier: ABC, entryDate: '2026-03-01' }],
  },
  {
    id: 9, title: 'Mulheres que Correm com os Lobos', categories: ['Autoajuda'], year: 1992, author: 'Clarissa Pinkola Estés',
    publisher: 'Rocco', edition: 'Nova edição', isbn: '9788532530135', pageCount: 592,
    synopsis: 'Clássico sobre o arquétipo da Mulher Selvagem e o resgate do instinto feminino através de mitos e histórias.',
    dimensions: { height: 23, width: 16, weight: 0.8, depth: 3.5 }, pricingGroup: 'Padrão', barcode: '9788532530135',
    entries: [{ quantity: 7, costValue: 38, supplier: XYZ, entryDate: '2026-01-10' }],
  },
  {
    id: 10, title: 'As 48 Leis do Poder', categories: ['Autoajuda'], year: 1998, author: 'Robert Greene',
    publisher: 'Rocco', edition: 'Edição resumida', isbn: '9788532508035', pageCount: 480,
    synopsis: 'Um guia sobre estratégia e poder, reunindo lições históricas sobre como pessoas bem-sucedidas alcançam e mantêm influência.',
    dimensions: { height: 21, width: 14, weight: 0.5, depth: 2.8 }, pricingGroup: 'Padrão', barcode: '9788532508035',
    entries: [{ quantity: 11, costValue: 34, supplier: XYZ, entryDate: '2026-02-25' }],
  },
  {
    id: 11, title: 'O Pequeno Príncipe', categories: ['Clássico'], year: 1943, author: 'Antoine de Saint-Exupéry',
    publisher: 'Agir', edition: 'Edição almofadada', isbn: '9788522005250', pageCount: 96,
    synopsis: 'A história do pequeno príncipe que viaja pelo universo e aprende sobre amor, amizade e o essencial invisível aos olhos.',
    dimensions: { height: 20, width: 13, weight: 0.25, depth: 1.0 }, pricingGroup: 'Padrão', barcode: '9788522005250',
    entries: [{ quantity: 30, costValue: 15, supplier: ABC, entryDate: '2026-01-05' }],
  },
  {
    id: 12, title: 'Mulher em Queda', categories: ['Suspense'], year: 2026, author: 'Colleen Hoover',
    publisher: 'Editora Novo Conceito', edition: '1ª', isbn: '9788556382755', pageCount: 368,
    synopsis: 'Lançamento recente da autora best-seller mundial, mesclando relacionamento intenso, segredos do passado e reviravoltas.',
    dimensions: { height: 21, width: 14, weight: 0.42, depth: 2.4 }, pricingGroup: 'Padrão', barcode: '9788556382755',
    entries: [{ quantity: 25, costValue: 30, supplier: XYZ, entryDate: '2026-03-10' }],
  },
];

// Catálogo implantado: os 12 iniciais e os adicionais (book-catalog-extra.ts)
export const BOOK_SEED: BookSeed[] = [...INITIAL_BOOKS, ...EXTRA_BOOK_SEED];

// RF0052/RN0051 - valor de venda: maior custo de entrada + margem do grupo de precificação
export function salePrice(maxCost: number, marginPercent: number): number {
  return Math.round(maxCost * (1 + marginPercent / 100) * 100) / 100;
}

// Catálogo inicial como o site e o chatbot o veem (usado nos testes)
export const BOOK_CATALOG: CatalogBook[] = BOOK_SEED.map(({ entries, categories, pricingGroup, ...book }) => ({
  ...book,
  category: categories[0],
  categories,
  pricingGroup,
  price: salePrice(
    Math.max(...entries.map(entry => entry.costValue)),
    PRICING_GROUPS.find(group => group.name === pricingGroup)!.marginPercent,
  ),
}));
