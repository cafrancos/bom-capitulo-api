import { recommendationProblem } from './answer-check';
import { buildPurchaseProfile } from './purchase-profile';
import { BOOK_CATALOG } from '../book/book-catalog';

const byTitle = (title: string) => BOOK_CATALOG.find(book => book.title === title)!;

describe('recommendationProblem', () => {
  // Cliente que compra Suspense (Verity, de Colleen Hoover)
  const profile = buildPurchaseProfile(
    [{ createdAt: new Date('2026-01-01'), items: [{ bookId: byTitle('Verity').id, title: 'Verity', quantity: 1 }] }],
    BOOK_CATALOG,
  );

  it('aceita a resposta que cita livros do catálogo e compras reais', () => {
    const answer = 'Você costuma ler Suspense e já levou livros de Colleen Hoover, então minha sugestão é “A Empregada”, ' +
      'de Freida McFadden. Outra boa opção é “Nunca Minta”, de Freida McFadden.';
    expect(recommendationProblem(answer, profile, BOOK_CATALOG)).toBeNull();
  });

  it('aponta o livro que não está no catálogo', () => {
    const answer = 'Pelo seu histórico, acho que vai gostar de “O Que Sobrará”, de Stephen King.';
    expect(recommendationProblem(answer, profile, BOOK_CATALOG)).toContain('fora do catálogo');
  });

  it('aponta a categoria que o cliente não compra', () => {
    const answer = 'Você costuma ler Fantasia, então minha sugestão é “O Hobbit”, de J. R. R. Tolkien.';
    expect(recommendationProblem(answer, profile, BOOK_CATALOG)).toContain('Fantasia');
  });

  it('aponta o autor que o cliente não comprou', () => {
    const answer = 'Você costuma ler Suspense e já levou livros de Tolkien, então minha sugestão é “A Empregada”, de Freida McFadden.';
    expect(recommendationProblem(answer, profile, BOOK_CATALOG)).toContain('Tolkien');
  });

  it('aponta a resposta que não atende a categoria pedida', () => {
    const answer = 'Como você comprou “Verity”, acho que vai gostar de “A Empregada”, de Freida McFadden.';
    const request = { categories: ['Infantil'], authors: [] };
    expect(recommendationProblem(answer, profile, BOOK_CATALOG, request)).toContain('não atende o pedido');
    // "Verity" foi comprado: citado na introdução, não conta como recomendação da categoria
    expect(recommendationProblem(answer, profile, BOOK_CATALOG, { categories: ['Suspense'], authors: [] })).toBeNull();
  });

  it('aponta a recomendação de um livro que o cliente já comprou, salvo se ele o citou', () => {
    const answer = 'Minha sugestão é “A Empregada”, de Freida McFadden. Outra boa opção é “Verity”, de Colleen Hoover.';
    expect(recommendationProblem(answer, profile, BOOK_CATALOG)).toContain('já comprou');
    const references = [byTitle('Verity').id];
    expect(recommendationProblem(answer, profile, BOOK_CATALOG, { categories: [], authors: [], references })).toBeNull();
  });

  it('aponta o livro citado como comprado que o cliente não comprou', () => {
    const answer = 'Como você comprou “A Paciente Silenciosa”, acho que vai gostar de “A Empregada”, de Freida McFadden.';
    expect(recommendationProblem(answer, profile, BOOK_CATALOG)).toContain('não comprou');
  });
});
