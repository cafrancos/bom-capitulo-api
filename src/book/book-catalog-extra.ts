import type { BookSeed } from './book-catalog';

// Livros adicionais do script de implantação (RNF0013), para o catálogo ter cerca de 100 livros.
// Títulos, autores e anos são de livros reais; editora, número de páginas e dimensões são aproximados.
// O ISBN e o código de barras são FICTÍCIOS (gerados com dígito verificador válido): servem só para teste.

type Row = [title: string, author: string, categories: string[], year: number, publisher: string, pages: number, synopsis: string];

const ROWS: Row[] = [
  // Ficção
  ['Cem Anos de Solidão', 'Gabriel García Márquez', ['Ficção', 'Clássico'], 1967, 'Record', 448, 'A saga da família Buendía ao longo de sete gerações na cidade fictícia de Macondo, marco do realismo mágico.'],
  ['O Alquimista', 'Paulo Coelho', ['Ficção'], 1988, 'Paralela', 208, 'Um jovem pastor andaluz atravessa o deserto em busca de um tesouro e aprende a seguir a própria lenda pessoal.'],
  ['Ensaio sobre a Cegueira', 'José Saramago', ['Ficção'], 1995, 'Companhia das Letras', 312, 'Uma epidemia de cegueira branca se espalha por uma cidade e expõe o melhor e o pior do ser humano.'],
  ['A Hora da Estrela', 'Clarice Lispector', ['Ficção'], 1977, 'Rocco', 88, 'A história de Macabéa, nordestina que vive no Rio de Janeiro, narrada por um escritor que reflete sobre o ato de escrever.'],
  ['Torto Arado', 'Itamar Vieira Junior', ['Ficção'], 2019, 'Todavia', 264, 'Duas irmãs do sertão baiano têm a vida marcada por um acidente na infância e pela luta pela terra.'],
  ['O Caçador de Pipas', 'Khaled Hosseini', ['Ficção'], 2003, 'Globo Livros', 368, 'A amizade entre dois meninos em Cabul e a culpa que acompanha um deles por toda a vida.'],
  ['A Menina que Roubava Livros', 'Markus Zusak', ['Ficção'], 2005, 'Intrínseca', 480, 'Na Alemanha nazista, uma menina encontra nos livros roubados um refúgio, numa história narrada pela Morte.'],
  ['A Vida Invisível de Eurídice Gusmão', 'Martha Batalha', ['Ficção'], 2016, 'Companhia das Letras', 192, 'Duas irmãs no Rio dos anos 1940 enfrentam as limitações impostas às mulheres de sua época.'],
  ['Tudo é Rio', 'Carla Madeira', ['Ficção', 'Romance'], 2014, 'Record', 210, 'Um casal marcado por uma tragédia e uma mulher que muda o rumo de suas vidas, numa narrativa intensa sobre perdão.'],
  // Suspense
  ['O Silêncio dos Inocentes', 'Thomas Harris', ['Suspense', 'Terror'], 1988, 'Record', 368, 'Uma agente do FBI busca a ajuda do brilhante e perigoso Hannibal Lecter para capturar um assassino em série.'],
  ['Garota Exemplar', 'Gillian Flynn', ['Suspense'], 2012, 'Intrínseca', 448, 'No dia do quinto aniversário de casamento, Amy desaparece e o marido se torna o principal suspeito.'],
  ['A Garota no Trem', 'Paula Hawkins', ['Suspense'], 2015, 'Record', 378, 'Uma mulher que observa a mesma casa todos os dias pela janela do trem se vê envolvida num desaparecimento.'],
  ['O Código Da Vinci', 'Dan Brown', ['Suspense'], 2003, 'Arqueiro', 432, 'Um professor de simbologia investiga um assassinato no Louvre e descobre pistas escondidas nas obras de Da Vinci.'],
  ['Os Homens que Não Amavam as Mulheres', 'Stieg Larsson', ['Suspense'], 2005, 'Companhia das Letras', 528, 'Um jornalista e uma hacker investigam o desaparecimento de uma jovem de uma família rica da Suécia.'],
  ['A Paciente Silenciosa', 'Alex Michaelides', ['Suspense'], 2019, 'Record', 336, 'Uma pintora mata o marido e nunca mais fala; um psicoterapeuta decide descobrir o motivo do seu silêncio.'],
  ['E Não Sobrou Nenhum', 'Agatha Christie', ['Suspense', 'Clássico'], 1939, 'Globo Livros', 240, 'Dez pessoas são convidadas para uma ilha isolada e começam a morrer uma a uma, seguindo uma cantiga infantil.'],
  ['Assassinato no Expresso do Oriente', 'Agatha Christie', ['Suspense', 'Clássico'], 1934, 'HarperCollins Brasil', 256, 'Hercule Poirot investiga um assassinato num trem parado pela neve, onde todos os passageiros têm algo a esconder.'],
  ['Boneco de Neve', 'Jo Nesbø', ['Suspense'], 2007, 'Record', 448, 'O detetive Harry Hole persegue um assassino que deixa um boneco de neve na cena de cada crime.'],
  // Finanças
  ['Pai Rico, Pai Pobre', 'Robert Kiyosaki', ['Finanças'], 1997, 'Alta Books', 336, 'As lições de dois pais com visões opostas sobre dinheiro e o que a escola não ensina sobre finanças.'],
  ['O Homem Mais Rico da Babilônia', 'George S. Clason', ['Finanças'], 1926, 'HarperCollins Brasil', 160, 'Parábolas ambientadas na antiga Babilônia com princípios simples para poupar, investir e sair das dívidas.'],
  ['Os Segredos da Mente Milionária', 'T. Harv Eker', ['Finanças', 'Autoajuda'], 2005, 'Sextante', 176, 'Como os pensamentos e crenças sobre dinheiro influenciam a forma de ganhar, gastar e investir.'],
  ['O Investidor Inteligente', 'Benjamin Graham', ['Finanças'], 1949, 'HarperCollins Brasil', 640, 'O clássico do investimento em valor, com a disciplina e a margem de segurança como pilares.'],
  ['Me Poupe!', 'Nathalia Arcuri', ['Finanças'], 2018, 'Sextante', 176, 'Um guia direto para organizar o orçamento, sair das dívidas e começar a investir no Brasil.'],
  ['Do Mil ao Milhão', 'Thiago Nigro', ['Finanças'], 2018, 'HarperCollins Brasil', 192, 'Os três pilares para enriquecer: gastar bem, investir melhor e ganhar mais.'],
  ['A Lógica do Cisne Negro', 'Nassim Nicholas Taleb', ['Finanças'], 2007, 'Objetiva', 456, 'Como eventos raros e imprevisíveis moldam os mercados e a história, e por que subestimamos o acaso.'],
  ['Casais Inteligentes Enriquecem Juntos', 'Gustavo Cerbasi', ['Finanças'], 2004, 'Sextante', 176, 'Como planejar as finanças a dois, conciliar objetivos e construir patrimônio em família.'],
  ['O Jeito Warren Buffett de Investir', 'Robert G. Hagstrom', ['Finanças'], 1994, 'Benvirá', 288, 'Os princípios que guiam as decisões de investimento de Warren Buffett, explicados com exemplos.'],
  // Autoajuda
  ['O Poder do Hábito', 'Charles Duhigg', ['Autoajuda'], 2012, 'Objetiva', 408, 'Como os hábitos funcionam no cérebro e como mudá-los na vida pessoal, nas empresas e na sociedade.'],
  ['Hábitos Atômicos', 'James Clear', ['Autoajuda'], 2018, 'Alta Books', 320, 'Pequenas mudanças diárias que, somadas, geram grandes resultados, com um método prático para criar bons hábitos.'],
  ['Mindset', 'Carol S. Dweck', ['Autoajuda'], 2006, 'Objetiva', 312, 'A diferença entre a mentalidade fixa e a de crescimento, e como ela afeta o aprendizado e o sucesso.'],
  ['O Poder do Agora', 'Eckhart Tolle', ['Autoajuda'], 1997, 'Sextante', 224, 'Um guia para viver o momento presente e se libertar da ansiedade causada pelo passado e pelo futuro.'],
  ['Como Fazer Amigos e Influenciar Pessoas', 'Dale Carnegie', ['Autoajuda', 'Clássico'], 1936, 'Sextante', 256, 'Princípios atemporais para se relacionar melhor, conquistar a confiança das pessoas e liderar.'],
  ['A Coragem de Ser Imperfeito', 'Brené Brown', ['Autoajuda'], 2012, 'Sextante', 208, 'Por que a vulnerabilidade é fonte de coragem, criatividade e conexão.'],
  ['Essencialismo', 'Greg McKeown', ['Autoajuda'], 2014, 'Sextante', 272, 'A disciplina de fazer menos, porém melhor, concentrando energia no que realmente importa.'],
  ['A Sutil Arte de Ligar o F*da-se', 'Mark Manson', ['Autoajuda'], 2016, 'Intrínseca', 224, 'Uma abordagem franca e bem-humorada sobre escolher com cuidado aquilo com que vale a pena se importar.'],
  ['Inteligência Emocional', 'Daniel Goleman', ['Autoajuda'], 1995, 'Objetiva', 384, 'Como reconhecer e lidar com as próprias emoções e as dos outros pesa mais que o QI na vida.'],
  // Clássico
  ['Dom Casmurro', 'Machado de Assis', ['Clássico'], 1899, 'Penguin-Companhia', 256, 'Bentinho relembra a vida com Capitu e a dúvida que nunca o abandonou: ela o traiu ou não?'],
  ['Memórias Póstumas de Brás Cubas', 'Machado de Assis', ['Clássico'], 1881, 'Penguin-Companhia', 280, 'Um defunto autor narra a própria vida com ironia, num dos marcos do realismo brasileiro.'],
  ['1984', 'George Orwell', ['Clássico', 'Ficção'], 1949, 'Companhia das Letras', 416, 'Num regime totalitário que vigia tudo e todos, Winston Smith ousa pensar por conta própria.'],
  ['Orgulho e Preconceito', 'Jane Austen', ['Clássico', 'Romance'], 1813, 'Martin Claret', 424, 'Elizabeth Bennet e o orgulhoso Sr. Darcy superam as primeiras impressões numa crítica à sociedade inglesa.'],
  ['A Revolução dos Bichos', 'George Orwell', ['Clássico'], 1945, 'Companhia das Letras', 152, 'Os animais de uma fazenda expulsam os humanos, mas o novo governo logo repete os velhos abusos.'],
  ['Grande Sertão: Veredas', 'João Guimarães Rosa', ['Clássico'], 1956, 'Companhia das Letras', 560, 'O jagunço Riobaldo conta sua travessia pelo sertão, seus pactos e seu amor por Diadorim.'],
  ['Crime e Castigo', 'Fiódor Dostoiévski', ['Clássico'], 1866, 'Editora 34', 568, 'Raskólnikov comete um assassinato e passa a ser consumido pela culpa e pelas próprias ideias.'],
  ['Dom Quixote', 'Miguel de Cervantes', ['Clássico'], 1605, 'Penguin-Companhia', 1232, 'Um fidalgo que leu romances de cavalaria demais sai pelo mundo como cavaleiro andante ao lado de Sancho Pança.'],
  ['O Cortiço', 'Aluísio Azevedo', ['Clássico'], 1890, 'Penguin-Companhia', 272, 'A vida coletiva de um cortiço no Rio de Janeiro do século XIX, retrato naturalista da sociedade da época.'],
  ['Vidas Secas', 'Graciliano Ramos', ['Clássico'], 1938, 'Record', 176, 'Uma família de retirantes atravessa o sertão nordestino fugindo da seca, em busca de sobrevivência.'],
  // Romance
  ['Como Eu Era Antes de Você', 'Jojo Moyes', ['Romance'], 2012, 'Intrínseca', 320, 'Lou vira cuidadora de Will, um jovem tetraplégico, e os dois mudam a vida um do outro.'],
  ['A Culpa é das Estrelas', 'John Green', ['Romance'], 2012, 'Intrínseca', 288, 'Dois adolescentes que se conhecem num grupo de apoio a pacientes com câncer vivem uma história de amor.'],
  ['Diário de uma Paixão', 'Nicholas Sparks', ['Romance'], 1996, 'Arqueiro', 240, 'Um homem lê para uma mulher a história de um amor de juventude que resistiu ao tempo e à distância.'],
  ['Os Sete Maridos de Evelyn Hugo', 'Taylor Jenkins Reid', ['Romance'], 2017, 'Paralela', 360, 'Uma lendária estrela de Hollywood decide contar a verdade sobre sua vida e seus sete casamentos.'],
  ['Para Todos os Garotos que Já Amei', 'Jenny Han', ['Romance'], 2014, 'Intrínseca', 320, 'As cartas secretas de amor de Lara Jean são enviadas por engano aos garotos por quem ela foi apaixonada.'],
  ['Teto para Dois', "Beth O'Leary", ['Romance'], 2019, 'Intrínseca', 352, 'Duas pessoas dividem um apartamento de um quarto sem nunca se encontrarem, comunicando-se por bilhetes.'],
  ['Amor & Gelato', 'Jenna Evans Welch', ['Romance'], 2016, 'Intrínseca', 320, 'Após a morte da mãe, Lina vai à Itália e descobre segredos do passado num velho diário.'],
  ['Eleanor & Park', 'Rainbow Rowell', ['Romance'], 2012, 'Novo Século', 328, 'Dois adolescentes deslocados se apaixonam ao som de fitas cassete e quadrinhos nos anos 1980.'],
  ['Me Chame pelo Seu Nome', 'André Aciman', ['Romance'], 2007, 'Intrínseca', 288, 'No verão italiano de 1983, Elio se apaixona por Oliver, um estudante americano hospedado na casa da família.'],
  // Fantasia
  ['O Hobbit', 'J. R. R. Tolkien', ['Fantasia', 'Clássico'], 1937, 'HarperCollins Brasil', 336, 'Bilbo Bolseiro parte numa aventura com treze anões para recuperar um tesouro guardado pelo dragão Smaug.'],
  ['A Sociedade do Anel', 'J. R. R. Tolkien', ['Fantasia'], 1954, 'HarperCollins Brasil', 576, 'Frodo recebe a missão de destruir o Um Anel e parte com companheiros pela Terra-média.'],
  ['Harry Potter e a Pedra Filosofal', 'J. K. Rowling', ['Fantasia', 'Infantil'], 1997, 'Rocco', 264, 'Um garoto descobre que é bruxo e começa seus estudos na Escola de Magia e Bruxaria de Hogwarts.'],
  ['O Nome do Vento', 'Patrick Rothfuss', ['Fantasia'], 2007, 'Arqueiro', 656, 'Kvothe, uma lenda viva, conta a verdadeira história de sua juventude, da tragédia à universidade de magia.'],
  ['A Guerra dos Tronos', 'George R. R. Martin', ['Fantasia'], 1996, 'Suma', 592, 'Famílias nobres disputam o Trono de Ferro enquanto uma ameaça antiga desperta além da Muralha.'],
  ['Duna', 'Frank Herbert', ['Fantasia', 'Ficção'], 1965, 'Aleph', 680, 'Paul Atreides chega ao planeta desértico Arrakis, fonte da especiaria mais valiosa do universo.'],
  ['As Crônicas de Nárnia', 'C. S. Lewis', ['Fantasia', 'Infantil'], 1950, 'WMF Martins Fontes', 752, 'Crianças atravessam para o mundo mágico de Nárnia e ajudam o leão Aslan a enfrentar o mal.'],
  ['Percy Jackson e o Ladrão de Raios', 'Rick Riordan', ['Fantasia', 'Infantil'], 2005, 'Intrínseca', 400, 'Percy descobre ser filho de Poseidon e precisa recuperar o raio roubado de Zeus.'],
  ['Mistborn: O Império Final', 'Brandon Sanderson', ['Fantasia'], 2006, 'LeYa', 608, 'Num mundo coberto de cinzas, uma jovem com poderes ligados aos metais se une a um plano para derrubar um imperador imortal.'],
  // Biografia
  ['Steve Jobs', 'Walter Isaacson', ['Biografia'], 2011, 'Companhia das Letras', 624, 'A biografia autorizada do fundador da Apple, baseada em entrevistas com ele, familiares e colegas.'],
  ['Einstein: Sua Vida, Seu Universo', 'Walter Isaacson', ['Biografia'], 2007, 'Companhia das Letras', 680, 'A vida do físico que mudou nossa compreensão do tempo e do espaço, entre a ciência e a política.'],
  ['Eu Sou Malala', 'Malala Yousafzai', ['Biografia'], 2013, 'Companhia das Letras', 360, 'A jovem paquistanesa que lutou pelo direito das meninas à educação e sobreviveu a um atentado.'],
  ['O Diário de Anne Frank', 'Anne Frank', ['Biografia', 'Clássico'], 1947, 'Record', 352, 'O diário de uma menina judia escondida com a família em Amsterdã durante a ocupação nazista.'],
  ['Minha História', 'Michelle Obama', ['Biografia'], 2018, 'Objetiva', 464, 'A ex-primeira-dama dos Estados Unidos conta sua trajetória da infância em Chicago à Casa Branca.'],
  ['Elon Musk', 'Walter Isaacson', ['Biografia'], 2023, 'Intrínseca', 672, 'A trajetória do empresário à frente de Tesla, SpaceX e outras empresas, com seus acertos e polêmicas.'],
  ['Agassi: Autobiografia', 'Andre Agassi', ['Biografia'], 2009, 'Globo Livros', 432, 'O tenista revela a relação de amor e ódio com o esporte que o levou ao topo do mundo.'],
  ['A Marca da Vitória', 'Phil Knight', ['Biografia', 'Finanças'], 2016, 'Sextante', 400, 'O fundador da Nike conta como transformou um pequeno negócio de tênis numa das maiores marcas do mundo.'],
  ['Chatô: O Rei do Brasil', 'Fernando Morais', ['Biografia'], 1994, 'Companhia das Letras', 736, 'A vida de Assis Chateaubriand, o magnata das comunicações que dominou a imprensa brasileira.'],
  // Infantil
  ['O Menino Maluquinho', 'Ziraldo', ['Infantil'], 1980, 'Melhoramentos', 112, 'Um menino alegre e cheio de ideias que tinha o olho maior que a barriga e panela na cabeça.'],
  ['Reinações de Narizinho', 'Monteiro Lobato', ['Infantil', 'Clássico'], 1931, 'Globinho', 240, 'As aventuras de Narizinho, Pedrinho e da boneca Emília no Sítio do Picapau Amarelo.'],
  ['Alice no País das Maravilhas', 'Lewis Carroll', ['Infantil', 'Clássico'], 1865, 'Zahar', 192, 'Alice segue um coelho branco até um mundo absurdo de personagens extraordinários.'],
  ['Matilda', 'Roald Dahl', ['Infantil'], 1988, 'WMF Martins Fontes', 256, 'Uma menina genial e apaixonada por livros descobre poderes especiais para enfrentar adultos injustos.'],
  ['A Fantástica Fábrica de Chocolate', 'Roald Dahl', ['Infantil'], 1964, 'WMF Martins Fontes', 208, 'Charlie ganha um bilhete dourado para visitar a misteriosa fábrica de chocolate de Willy Wonka.'],
  ['Diário de um Banana', 'Jeff Kinney', ['Infantil'], 2007, 'VR Editora', 224, 'O diário ilustrado de Greg Heffley e suas trapalhadas no primeiro ano do ensino fundamental II.'],
  ['Extraordinário', 'R. J. Palacio', ['Infantil'], 2012, 'Intrínseca', 320, 'Auggie, um menino com uma deformidade facial, enfrenta o desafio de frequentar a escola pela primeira vez.'],
  ['Bisa Bia, Bisa Bel', 'Ana Maria Machado', ['Infantil'], 1982, 'Salamandra', 96, 'Isabel descobre uma foto da bisavó e passa a conversar com ela, misturando passado, presente e futuro.'],
  ['A Bolsa Amarela', 'Lygia Bojunga', ['Infantil'], 1976, 'Casa Lygia Bojunga', 136, 'Raquel esconde numa bolsa amarela suas três grandes vontades: crescer, ser garoto e escrever.'],
  // Terror
  ['It: A Coisa', 'Stephen King', ['Terror'], 1986, 'Suma', 1104, 'Um grupo de amigos enfrenta uma entidade que assume a forma de um palhaço na cidade de Derry.'],
  ['O Iluminado', 'Stephen King', ['Terror'], 1977, 'Suma', 520, 'Jack Torrance aceita cuidar de um hotel isolado durante o inverno, e forças do lugar o levam à loucura.'],
  ['Cemitério Maldito', 'Stephen King', ['Terror'], 1983, 'Suma', 424, 'Um médico descobre um antigo cemitério indígena capaz de trazer os mortos de volta, mas não como eram.'],
  ['Drácula', 'Bram Stoker', ['Terror', 'Clássico'], 1897, 'DarkSide Books', 576, 'O conde Drácula deixa a Transilvânia rumo a Londres, e um grupo se une para enfrentar o vampiro.'],
  ['Frankenstein', 'Mary Shelley', ['Terror', 'Clássico'], 1818, 'DarkSide Books', 304, 'Victor Frankenstein dá vida a uma criatura e é perseguido pelas consequências de seu ato.'],
  ['O Exorcista', 'William Peter Blatty', ['Terror'], 1971, 'DarkSide Books', 384, 'Uma menina apresenta comportamentos assustadores e dois padres tentam salvá-la de uma possessão.'],
  ['Caixa de Pássaros', 'Josh Malerman', ['Terror', 'Suspense'], 2014, 'Intrínseca', 272, 'Num mundo onde ver algo misterioso leva à loucura, uma mãe atravessa um rio de olhos vendados com os filhos.'],
  ['A Assombração da Casa da Colina', 'Shirley Jackson', ['Terror'], 1959, 'Suma', 248, 'Quatro pessoas se hospedam numa mansão com fama de assombrada para investigar fenômenos sobrenaturais.'],
  ['O Bebê de Rosemary', 'Ira Levin', ['Terror'], 1967, 'DarkSide Books', 288, 'Uma jovem grávida passa a suspeitar que os vizinhos têm planos sinistros para o seu bebê.'],
];

// ISBN-13 fictício (prefixo 978-65-99) com dígito verificador válido
function fakeIsbn(id: number): string {
  const base = `9786599${String(id).padStart(5, '0')}`;
  const sum = base.split('').reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);
  return `${base}${(10 - (sum % 10)) % 10}`;
}

const SUPPLIERS = ['Distribuidora ABC', 'Editora Fornecedora XYZ'];

// Valores determinísticos (o script gera sempre os mesmos dados): custo pelo tamanho do livro, com uma variação
export const EXTRA_BOOK_SEED: BookSeed[] = ROWS.map(([title, author, categories, year, publisher, pages, synopsis], index) => {
  const id = 13 + index;
  const cost = Math.min(60, Math.round((12 + pages / 25 + (id % 7) * 1.5) * 10) / 10);
  const month = String(1 + (id % 10)).padStart(2, '0');
  const entries = [{ quantity: 8 + (id * 7) % 23, costValue: cost, supplier: SUPPLIERS[id % 2], entryDate: `2026-${month}-${String(1 + (id % 27)).padStart(2, '0')}` }];
  // Alguns livros com uma segunda entrada de custo diferente (RN0051: vale o maior custo)
  if (id % 4 === 0) {
    entries.push({ quantity: 5 + (id % 9), costValue: Math.round(cost * 1.08 * 10) / 10, supplier: SUPPLIERS[(id + 1) % 2], entryDate: `2026-${month}-28` });
  }
  return {
    id,
    title,
    author,
    categories,
    year,
    publisher,
    edition: '1ª',
    isbn: fakeIsbn(id),
    pageCount: pages,
    synopsis,
    dimensions: {
      height: 21,
      width: 14,
      depth: Math.round((0.6 + pages / 160) * 10) / 10,
      weight: Math.round((0.12 + pages * 0.0011) * 100) / 100,
    },
    pricingGroup: id % 5 === 0 ? 'Promocional' : 'Padrão',
    barcode: fakeIsbn(id),
    entries,
  };
});
