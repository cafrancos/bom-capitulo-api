import { BOOK_CATALOG } from '../book/book-catalog';
import { buildCatalogFacts, mentionedCategories, unknownRequestedTitle } from './catalog-facts';

describe('Informações do catálogo para perguntas de fato', () => {
  const facts = (message: string) => buildCatalogFacts(message, BOOK_CATALOG);

  it('pergunta sobre um livro recebe a ficha dele', () => {
    const result = facts('Do que fala Verity?')!;
    expect(result).toContain('“Verity”: autor Colleen Hoover; categoria Suspense; editora Editora Novo Conceito');
    expect(result).toContain('manuscrito escondido');
    expect(result).not.toContain('To Kill a Mockingbird');
  });

  it('pergunta por categoria recebe só os livros dela', () => {
    const result = facts('Quais livros de suspense vocês têm?')!;
    const suspense = BOOK_CATALOG.filter(book => book.categories.includes('Suspense')).length;
    expect(result.startsWith(`Livros de Suspense no catálogo (são ${suspense}; cite todos): `)).toBe(true);
    for (const title of ['Verity', 'Nunca Minta', 'A Empregada', 'Mulher em Queda']) expect(result).toContain(title);
    expect(result).not.toContain('O Pequeno Príncipe');
  });

  it('pergunta por autor recebe os livros do autor', () => {
    expect(facts('Tem livros da Freida McFadden?')).toContain('Livros de Freida McFadden no catálogo (são 2; cite todos): “Nunca Minta”');
    expect(facts('Vocês vendem algo do Matt Haig?')).toContain('“A Biblioteca da Meia-Noite”');
  });

  it('dúvida sobre a loja recebe a regra da loja', () => {
    expect(facts('Como faço para trocar um livro?')).toMatch(/^Trocas: depois que o pedido é entregue/);
    expect(facts('Quanto custa o frete?')).toMatch(/^Frete: /);
    expect(facts('Como uso meu cupom de troca?')).toContain('O cupom é informado na tela de pagamento.');
  });

  it('livro de um assunto que não existe recebe as categorias do catálogo', () => {
    expect(facts('Tem algum livro sobre culinária?')).toContain('somente livros destas categorias: Ficção, Suspense, Finanças, Autoajuda, Clássico');
  });

  it('pedido de recomendação fica com o modelo ajustado (sem informações)', () => {
    expect(facts('Me recomenda um livro?')).toBeNull();
    expect(facts('Me indique livros de romance')).toBeNull();
  });

  it('reconhece a categoria no plural', () => {
    expect(mentionedCategories('me indique livros infantis', BOOK_CATALOG)).toEqual(['Infantil']);
    expect(mentionedCategories('tem ficções e clássicos?', BOOK_CATALOG)).toEqual(expect.arrayContaining(['Ficção', 'Clássico']));
    expect(facts('Gosto de suspense, me indica algo?')).toBeNull();
    expect(facts('Me indica um livro parecido com Verity')).toBeNull();
    expect(facts('Oi, tudo bem?')).toBeNull();
  });

  it('identifica o título pedido que não existe no catálogo', () => {
    expect(unknownRequestedTitle('Me recomenda o livro Sapiens', BOOK_CATALOG)).toBe('Sapiens');
    expect(unknownRequestedTitle('Vocês têm o livro “Clean Code”?', BOOK_CATALOG)).toBe('Clean Code');
    // Livros, autores e categorias do catálogo, descrições e frases sobre pedidos não são títulos desconhecidos
    expect(unknownRequestedTitle('procura o livro Me poupe', BOOK_CATALOG)).toBeNull();
    expect(unknownRequestedTitle('Me indica um livro de Fantasia', BOOK_CATALOG)).toBeNull();
    expect(unknownRequestedTitle('Me recomenda um livro parecido com Verity', BOOK_CATALOG)).toBeNull();
    expect(unknownRequestedTitle('Quero um livro para ler na praia', BOOK_CATALOG)).toBeNull();
    expect(unknownRequestedTitle('o livro chegou com a capa amassada', BOOK_CATALOG)).toBeNull();
  });
});
