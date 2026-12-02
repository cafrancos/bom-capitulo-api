--
-- PostgreSQL database dump
--

\restrict bdJgiSYebewTlgA1sxtc3Q47eIwxykpkxisep8KEF6CWF9GueKKKfFtV8SFEyNk

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
--

SET SESSION AUTHORIZATION DEFAULT;

ALTER TABLE public.customers DISABLE TRIGGER ALL;

INSERT INTO public.customers VALUES (1, 'Massa de Vendas', 'massa.vendas@bomcapitulo.com', '99988877766', 'Feminino', '1990-01-01 00:00:00', '$2b$10$PV18JepmkvaErzgqBevRsu.y/6EtvyyS6hQE.qtGqwVwsTUdMixBe', true);
INSERT INTO public.customers VALUES (2, 'Ana Suspense', 'ana.suspense@bomcapitulo.com', '90000000001', 'Feminino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);
INSERT INTO public.customers VALUES (3, 'Bruno Finanças', 'bruno.financas@bomcapitulo.com', '90000000002', 'Masculino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);
INSERT INTO public.customers VALUES (4, 'Carla Clássicos', 'carla.classicos@bomcapitulo.com', '90000000003', 'Feminino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);
INSERT INTO public.customers VALUES (5, 'Diego Ficção', 'diego.ficcao@bomcapitulo.com', '90000000004', 'Masculino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);
INSERT INTO public.customers VALUES (6, 'Elisa Hoover', 'elisa.hoover@bomcapitulo.com', '90000000005', 'Feminino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);
INSERT INTO public.customers VALUES (7, 'Fábio Autoajuda', 'fabio.autoajuda@bomcapitulo.com', '90000000006', 'Masculino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);
INSERT INTO public.customers VALUES (8, 'Gabriela Thrillers', 'gabriela.thrillers@bomcapitulo.com', '90000000007', 'Feminino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);
INSERT INTO public.customers VALUES (9, 'Henrique Investidor', 'henrique.investidor@bomcapitulo.com', '90000000008', 'Masculino', '1995-05-10 00:00:00', '$2b$10$yli7jxfqqGk8CtZvgkt8X.EFU2mNPrSk2yFrko2HKyGVFM9FEuZCa', true);


ALTER TABLE public.customers ENABLE TRIGGER ALL;

--
-- Data for Name: addresses; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.addresses DISABLE TRIGGER ALL;



ALTER TABLE public.addresses ENABLE TRIGGER ALL;

--
-- Data for Name: authors; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.authors DISABLE TRIGGER ALL;

INSERT INTO public.authors VALUES (1, 'F. Scott Fitzgerald');
INSERT INTO public.authors VALUES (2, 'Harper Lee');
INSERT INTO public.authors VALUES (3, 'Colleen Hoover');
INSERT INTO public.authors VALUES (4, 'Socorro Acioli');
INSERT INTO public.authors VALUES (5, 'Freida McFadden');
INSERT INTO public.authors VALUES (6, 'Morgan Housel');
INSERT INTO public.authors VALUES (7, 'Matt Haig');
INSERT INTO public.authors VALUES (8, 'Clarissa Pinkola Estés');
INSERT INTO public.authors VALUES (9, 'Robert Greene');
INSERT INTO public.authors VALUES (10, 'Antoine de Saint-Exupéry');
INSERT INTO public.authors VALUES (11, 'Gabriel García Márquez');
INSERT INTO public.authors VALUES (12, 'Paulo Coelho');
INSERT INTO public.authors VALUES (13, 'José Saramago');
INSERT INTO public.authors VALUES (14, 'Clarice Lispector');
INSERT INTO public.authors VALUES (15, 'Itamar Vieira Junior');
INSERT INTO public.authors VALUES (16, 'Khaled Hosseini');
INSERT INTO public.authors VALUES (17, 'Markus Zusak');
INSERT INTO public.authors VALUES (18, 'Martha Batalha');
INSERT INTO public.authors VALUES (19, 'Carla Madeira');
INSERT INTO public.authors VALUES (20, 'Thomas Harris');
INSERT INTO public.authors VALUES (21, 'Gillian Flynn');
INSERT INTO public.authors VALUES (22, 'Paula Hawkins');
INSERT INTO public.authors VALUES (23, 'Dan Brown');
INSERT INTO public.authors VALUES (24, 'Stieg Larsson');
INSERT INTO public.authors VALUES (25, 'Alex Michaelides');
INSERT INTO public.authors VALUES (26, 'Agatha Christie');
INSERT INTO public.authors VALUES (27, 'Jo Nesbø');
INSERT INTO public.authors VALUES (28, 'Robert Kiyosaki');
INSERT INTO public.authors VALUES (29, 'George S. Clason');
INSERT INTO public.authors VALUES (30, 'T. Harv Eker');
INSERT INTO public.authors VALUES (31, 'Benjamin Graham');
INSERT INTO public.authors VALUES (32, 'Nathalia Arcuri');
INSERT INTO public.authors VALUES (33, 'Thiago Nigro');
INSERT INTO public.authors VALUES (34, 'Nassim Nicholas Taleb');
INSERT INTO public.authors VALUES (35, 'Gustavo Cerbasi');
INSERT INTO public.authors VALUES (36, 'Robert G. Hagstrom');
INSERT INTO public.authors VALUES (37, 'Charles Duhigg');
INSERT INTO public.authors VALUES (38, 'James Clear');
INSERT INTO public.authors VALUES (39, 'Carol S. Dweck');
INSERT INTO public.authors VALUES (40, 'Eckhart Tolle');
INSERT INTO public.authors VALUES (41, 'Dale Carnegie');
INSERT INTO public.authors VALUES (42, 'Brené Brown');
INSERT INTO public.authors VALUES (43, 'Greg McKeown');
INSERT INTO public.authors VALUES (44, 'Mark Manson');
INSERT INTO public.authors VALUES (45, 'Daniel Goleman');
INSERT INTO public.authors VALUES (46, 'Machado de Assis');
INSERT INTO public.authors VALUES (47, 'George Orwell');
INSERT INTO public.authors VALUES (48, 'Jane Austen');
INSERT INTO public.authors VALUES (49, 'João Guimarães Rosa');
INSERT INTO public.authors VALUES (50, 'Fiódor Dostoiévski');
INSERT INTO public.authors VALUES (51, 'Miguel de Cervantes');
INSERT INTO public.authors VALUES (52, 'Aluísio Azevedo');
INSERT INTO public.authors VALUES (53, 'Graciliano Ramos');
INSERT INTO public.authors VALUES (54, 'Jojo Moyes');
INSERT INTO public.authors VALUES (55, 'John Green');
INSERT INTO public.authors VALUES (56, 'Nicholas Sparks');
INSERT INTO public.authors VALUES (57, 'Taylor Jenkins Reid');
INSERT INTO public.authors VALUES (58, 'Jenny Han');
INSERT INTO public.authors VALUES (59, 'Beth O''Leary');
INSERT INTO public.authors VALUES (60, 'Jenna Evans Welch');
INSERT INTO public.authors VALUES (61, 'Rainbow Rowell');
INSERT INTO public.authors VALUES (62, 'André Aciman');
INSERT INTO public.authors VALUES (63, 'J. R. R. Tolkien');
INSERT INTO public.authors VALUES (64, 'J. K. Rowling');
INSERT INTO public.authors VALUES (65, 'Patrick Rothfuss');
INSERT INTO public.authors VALUES (66, 'George R. R. Martin');
INSERT INTO public.authors VALUES (67, 'Frank Herbert');
INSERT INTO public.authors VALUES (68, 'C. S. Lewis');
INSERT INTO public.authors VALUES (69, 'Rick Riordan');
INSERT INTO public.authors VALUES (70, 'Brandon Sanderson');
INSERT INTO public.authors VALUES (71, 'Walter Isaacson');
INSERT INTO public.authors VALUES (72, 'Malala Yousafzai');
INSERT INTO public.authors VALUES (73, 'Anne Frank');
INSERT INTO public.authors VALUES (74, 'Michelle Obama');
INSERT INTO public.authors VALUES (75, 'Andre Agassi');
INSERT INTO public.authors VALUES (76, 'Phil Knight');
INSERT INTO public.authors VALUES (77, 'Fernando Morais');
INSERT INTO public.authors VALUES (78, 'Ziraldo');
INSERT INTO public.authors VALUES (79, 'Monteiro Lobato');
INSERT INTO public.authors VALUES (80, 'Lewis Carroll');
INSERT INTO public.authors VALUES (81, 'Roald Dahl');
INSERT INTO public.authors VALUES (82, 'Jeff Kinney');
INSERT INTO public.authors VALUES (83, 'R. J. Palacio');
INSERT INTO public.authors VALUES (84, 'Ana Maria Machado');
INSERT INTO public.authors VALUES (85, 'Lygia Bojunga');
INSERT INTO public.authors VALUES (86, 'Stephen King');
INSERT INTO public.authors VALUES (87, 'Bram Stoker');
INSERT INTO public.authors VALUES (88, 'Mary Shelley');
INSERT INTO public.authors VALUES (89, 'William Peter Blatty');
INSERT INTO public.authors VALUES (90, 'Josh Malerman');
INSERT INTO public.authors VALUES (91, 'Shirley Jackson');
INSERT INTO public.authors VALUES (92, 'Ira Levin');


ALTER TABLE public.authors ENABLE TRIGGER ALL;

--
-- Data for Name: pricing_groups; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.pricing_groups DISABLE TRIGGER ALL;

INSERT INTO public.pricing_groups VALUES (1, 'Padrão', 30.00);
INSERT INTO public.pricing_groups VALUES (2, 'Promocional', 15.00);


ALTER TABLE public.pricing_groups ENABLE TRIGGER ALL;

--
-- Data for Name: publishers; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.publishers DISABLE TRIGGER ALL;

INSERT INTO public.publishers VALUES (1, 'Charles Scribner''s Sons');
INSERT INTO public.publishers VALUES (2, 'J.B. Lippincott & Co.');
INSERT INTO public.publishers VALUES (3, 'Editora Novo Conceito');
INSERT INTO public.publishers VALUES (4, 'Companhia das Letras');
INSERT INTO public.publishers VALUES (5, 'Editora Arqueiro');
INSERT INTO public.publishers VALUES (6, 'Harper Collins');
INSERT INTO public.publishers VALUES (7, 'Editora Bertrand Brasil');
INSERT INTO public.publishers VALUES (8, 'Rocco');
INSERT INTO public.publishers VALUES (9, 'Agir');
INSERT INTO public.publishers VALUES (10, 'Record');
INSERT INTO public.publishers VALUES (11, 'Paralela');
INSERT INTO public.publishers VALUES (12, 'Todavia');
INSERT INTO public.publishers VALUES (13, 'Globo Livros');
INSERT INTO public.publishers VALUES (14, 'Intrínseca');
INSERT INTO public.publishers VALUES (15, 'Arqueiro');
INSERT INTO public.publishers VALUES (16, 'HarperCollins Brasil');
INSERT INTO public.publishers VALUES (17, 'Alta Books');
INSERT INTO public.publishers VALUES (18, 'Sextante');
INSERT INTO public.publishers VALUES (19, 'Objetiva');
INSERT INTO public.publishers VALUES (20, 'Benvirá');
INSERT INTO public.publishers VALUES (21, 'Penguin-Companhia');
INSERT INTO public.publishers VALUES (22, 'Martin Claret');
INSERT INTO public.publishers VALUES (23, 'Editora 34');
INSERT INTO public.publishers VALUES (24, 'Novo Século');
INSERT INTO public.publishers VALUES (25, 'Suma');
INSERT INTO public.publishers VALUES (26, 'Aleph');
INSERT INTO public.publishers VALUES (27, 'WMF Martins Fontes');
INSERT INTO public.publishers VALUES (28, 'LeYa');
INSERT INTO public.publishers VALUES (29, 'Melhoramentos');
INSERT INTO public.publishers VALUES (30, 'Globinho');
INSERT INTO public.publishers VALUES (31, 'Zahar');
INSERT INTO public.publishers VALUES (32, 'VR Editora');
INSERT INTO public.publishers VALUES (33, 'Salamandra');
INSERT INTO public.publishers VALUES (34, 'Casa Lygia Bojunga');
INSERT INTO public.publishers VALUES (35, 'DarkSide Books');


ALTER TABLE public.publishers ENABLE TRIGGER ALL;

--
-- Data for Name: books; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.books DISABLE TRIGGER ALL;

INSERT INTO public.books VALUES (1, 'The Great Gatsby', 1925, '1st', '9780743273565', 180, 'Na Era do Jazz, o misterioso milionário Jay Gatsby dá festas grandiosas na esperança de reconquistar Daisy Buchanan, seu amor do passado.', '{"depth": 2.5, "width": 13.3, "height": 20.3, "weight": 0.5}', '9780743273565', 'Ficção', 32.50, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 1, 1, 1);
INSERT INTO public.books VALUES (2, 'To Kill a Mockingbird', 1960, '1st', '9780061120084', 281, 'No sul dos Estados Unidos, a menina Scout acompanha o pai, um advogado, na defesa de um homem negro acusado injustamente, numa história sobre racismo e infância.', '{"depth": 2.5, "width": 14, "height": 21.5, "weight": 0.6}', '9780061120084', 'Ficção', 23.40, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 2, 2, 1);
INSERT INTO public.books VALUES (3, 'Verity', 2018, '1ª', '9788556381161', 336, 'Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido.', '{"depth": 2.2, "width": 14, "height": 21, "weight": 0.4}', '9788556381161', 'Suspense', 36.40, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 3, 3, 1);
INSERT INTO public.books VALUES (4, 'A Cabeça do Santo', 2014, '1ª', '9788535925271', 216, 'Um jovem descobre o dom de ouvir as preces das mulheres para Santo Antônio, numa jornada pelo sertão do Ceará.', '{"depth": 1.5, "width": 14, "height": 21, "weight": 0.3}', '9788535925271', 'Ficção', 28.60, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 4, 4, 1);
INSERT INTO public.books VALUES (5, 'Nunca Minta', 2022, '1ª', '9786555653210', 320, 'Um thriller que entrelaça passado e presente em uma história repleta de mistérios e revelações surpreendentes.', '{"depth": 2.1, "width": 14, "height": 21, "weight": 0.4}', '9786555653210', 'Suspense', 33.80, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 5, 5, 1);
INSERT INTO public.books VALUES (6, 'A Empregada', 2021, '1ª', '9786555651889', 352, 'Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo.', '{"depth": 2.3, "width": 14, "height": 21, "weight": 0.4}', '9786555651889', 'Suspense', 35.10, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 5, 5, 1);
INSERT INTO public.books VALUES (7, 'A Psicologia Financeira', 2020, '1ª', '9788595085163', 256, 'Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças.', '{"depth": 1.8, "width": 14, "height": 21, "weight": 0.35}', '9788595085163', 'Finanças', 36.80, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 6, 6, 2);
INSERT INTO public.books VALUES (8, 'A Biblioteca da Meia-Noite', 2020, '1ª', '9786559620915', 288, 'Entre a vida e a morte existe uma biblioteca, e cada livro nela dá a chance de experimentar como teria sido viver de outra forma.', '{"depth": 2, "width": 14, "height": 21, "weight": 0.35}', '9786559620915', 'Ficção', 31.20, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 7, 7, 1);
INSERT INTO public.books VALUES (9, 'Mulheres que Correm com os Lobos', 1992, 'Nova edição', '9788532530135', 592, 'Clássico sobre o arquétipo da Mulher Selvagem e o resgate do instinto feminino através de mitos e histórias.', '{"depth": 3.5, "width": 16, "height": 23, "weight": 0.8}', '9788532530135', 'Autoajuda', 49.40, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 8, 8, 1);
INSERT INTO public.books VALUES (10, 'As 48 Leis do Poder', 1998, 'Edição resumida', '9788532508035', 480, 'Um guia sobre estratégia e poder, reunindo lições históricas sobre como pessoas bem-sucedidas alcançam e mantêm influência.', '{"depth": 2.8, "width": 14, "height": 21, "weight": 0.5}', '9788532508035', 'Autoajuda', 44.20, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 9, 8, 1);
INSERT INTO public.books VALUES (11, 'O Pequeno Príncipe', 1943, 'Edição almofadada', '9788522005250', 96, 'A história do pequeno príncipe que viaja pelo universo e aprende sobre amor, amizade e o essencial invisível aos olhos.', '{"depth": 1, "width": 13, "height": 20, "weight": 0.25}', '9788522005250', 'Clássico', 19.50, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 10, 9, 1);
INSERT INTO public.books VALUES (12, 'Mulher em Queda', 2026, '1ª', '9788556382755', 368, 'Lançamento recente da autora best-seller mundial, mesclando relacionamento intenso, segredos do passado e reviravoltas.', '{"depth": 2.4, "width": 14, "height": 21, "weight": 0.42}', '9788556382755', 'Suspense', 39.00, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 3, 3, 1);
INSERT INTO public.books VALUES (13, 'Cem Anos de Solidão', 1967, '1ª', '9786599000133', 448, 'A saga da família Buendía ao longo de sete gerações na cidade fictícia de Macondo, marco do realismo mágico.', '{"depth": 3.4, "width": 14, "height": 21, "weight": 0.61}', '9786599000133', 'Ficção', 50.57, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 11, 10, 1);
INSERT INTO public.books VALUES (14, 'O Alquimista', 1988, '1ª', '9786599000140', 208, 'Um jovem pastor andaluz atravessa o deserto em busca de um tesouro e aprende a seguir a própria lenda pessoal.', '{"depth": 1.9, "width": 14, "height": 21, "weight": 0.35}', '9786599000140', 'Ficção', 26.39, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 12, 11, 1);
INSERT INTO public.books VALUES (15, 'Ensaio sobre a Cegueira', 1995, '1ª', '9786599000157', 312, 'Uma epidemia de cegueira branca se espalha por uma cidade e expõe o melhor e o pior do ser humano.', '{"depth": 2.6, "width": 14, "height": 21, "weight": 0.46}', '9786599000157', 'Ficção', 29.90, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 13, 4, 2);
INSERT INTO public.books VALUES (16, 'A Hora da Estrela', 1977, '1ª', '9786599000164', 88, 'A história de Macabéa, nordestina que vive no Rio de Janeiro, narrada por um escritor que reflete sobre o ato de escrever.', '{"depth": 1.2, "width": 14, "height": 21, "weight": 0.22}', '9786599000164', 'Ficção', 26.00, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 14, 8, 1);
INSERT INTO public.books VALUES (17, 'Torto Arado', 2019, '1ª', '9786599000171', 264, 'Duas irmãs do sertão baiano têm a vida marcada por um acidente na infância e pela luta pela terra.', '{"depth": 2.3, "width": 14, "height": 21, "weight": 0.41}', '9786599000171', 'Ficção', 35.23, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 15, 12, 1);
INSERT INTO public.books VALUES (18, 'O Caçador de Pipas', 2003, '1ª', '9786599000188', 368, 'A amizade entre dois meninos em Cabul e a culpa que acompanha um deles por toda a vida.', '{"depth": 2.9, "width": 14, "height": 21, "weight": 0.52}', '9786599000188', 'Ficção', 42.51, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 16, 13, 1);
INSERT INTO public.books VALUES (19, 'A Menina que Roubava Livros', 2005, '1ª', '9786599000195', 480, 'Na Alemanha nazista, uma menina encontra nos livros roubados um refúgio, numa história narrada pela Morte.', '{"depth": 3.6, "width": 14, "height": 21, "weight": 0.65}', '9786599000195', 'Ficção', 50.31, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 17, 14, 1);
INSERT INTO public.books VALUES (20, 'A Vida Invisível de Eurídice Gusmão', 2016, '1ª', '9786599000201', 192, 'Duas irmãs no Rio dos anos 1940 enfrentam as limitações impostas às mulheres de sua época.', '{"depth": 1.8, "width": 14, "height": 21, "weight": 0.33}', '9786599000201', 'Ficção', 35.65, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 18, 4, 2);
INSERT INTO public.books VALUES (21, 'Tudo é Rio', 2014, '1ª', '9786599000218', 210, 'Um casal marcado por uma tragédia e uma mulher que muda o rumo de suas vidas, numa narrativa intensa sobre perdão.', '{"depth": 1.9, "width": 14, "height": 21, "weight": 0.35}', '9786599000218', 'Ficção', 26.52, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 19, 10, 1);
INSERT INTO public.books VALUES (22, 'O Silêncio dos Inocentes', 1988, '1ª', '9786599000225', 368, 'Uma agente do FBI busca a ajuda do brilhante e perigoso Hannibal Lecter para capturar um assassino em série.', '{"depth": 2.9, "width": 14, "height": 21, "weight": 0.52}', '9786599000225', 'Suspense', 36.66, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 20, 10, 1);
INSERT INTO public.books VALUES (23, 'Garota Exemplar', 2012, '1ª', '9786599000232', 448, 'No dia do quinto aniversário de casamento, Amy desaparece e o marido se torna o principal suspeito.', '{"depth": 3.4, "width": 14, "height": 21, "weight": 0.61}', '9786599000232', 'Suspense', 42.77, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 21, 14, 1);
INSERT INTO public.books VALUES (24, 'A Garota no Trem', 2015, '1ª', '9786599000249', 378, 'Uma mulher que observa a mesma casa todos os dias pela janela do trem se vê envolvida num desaparecimento.', '{"depth": 3, "width": 14, "height": 21, "weight": 0.54}', '9786599000249', 'Suspense', 44.33, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 22, 10, 1);
INSERT INTO public.books VALUES (25, 'O Código Da Vinci', 2003, '1ª', '9786599000256', 432, 'Um professor de simbologia investiga um assassinato no Louvre e descobre pistas escondidas nas obras de Da Vinci.', '{"depth": 3.3, "width": 14, "height": 21, "weight": 0.6}', '9786599000256', 'Suspense', 40.59, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 23, 15, 2);
INSERT INTO public.books VALUES (26, 'Os Homens que Não Amavam as Mulheres', 2005, '1ª', '9786599000263', 528, 'Um jornalista e uma hacker investigam o desaparecimento de uma jovem de uma família rica da Suécia.', '{"depth": 3.9, "width": 14, "height": 21, "weight": 0.7}', '9786599000263', 'Suspense', 52.78, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 24, 4, 1);
INSERT INTO public.books VALUES (27, 'A Paciente Silenciosa', 2019, '1ª', '9786599000270', 336, 'Uma pintora mata o marido e nunca mais fala; um psicoterapeuta decide descobrir o motivo do seu silêncio.', '{"depth": 2.7, "width": 14, "height": 21, "weight": 0.49}', '9786599000270', 'Suspense', 44.72, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 25, 10, 1);
INSERT INTO public.books VALUES (28, 'E Não Sobrou Nenhum', 1939, '1ª', '9786599000287', 240, 'Dez pessoas são convidadas para uma ilha isolada e começam a morrer uma a uma, seguindo uma cantiga infantil.', '{"depth": 2.1, "width": 14, "height": 21, "weight": 0.38}', '9786599000287', 'Suspense', 30.29, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 26, 13, 1);
INSERT INTO public.books VALUES (29, 'Assassinato no Expresso do Oriente', 1934, '1ª', '9786599000294', 256, 'Hercule Poirot investiga um assassinato num trem parado pela neve, onde todos os passageiros têm algo a esconder.', '{"depth": 2.2, "width": 14, "height": 21, "weight": 0.4}', '9786599000294', 'Suspense', 30.81, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 26, 16, 1);
INSERT INTO public.books VALUES (30, 'Boneco de Neve', 2007, '1ª', '9786599000300', 448, 'O detetive Harry Hole persegue um assassino que deixa um boneco de neve na cena de cada crime.', '{"depth": 3.4, "width": 14, "height": 21, "weight": 0.61}', '9786599000300', 'Suspense', 37.83, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 27, 10, 2);
INSERT INTO public.books VALUES (31, 'Pai Rico, Pai Pobre', 1997, '1ª', '9786599000317', 336, 'As lições de dois pais com visões opostas sobre dinheiro e o que a escola não ensina sobre finanças.', '{"depth": 2.7, "width": 14, "height": 21, "weight": 0.49}', '9786599000317', 'Finanças', 38.87, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 28, 17, 1);
INSERT INTO public.books VALUES (32, 'O Homem Mais Rico da Babilônia', 1926, '1ª', '9786599000324', 160, 'Parábolas ambientadas na antiga Babilônia com princípios simples para poupar, investir e sair das dívidas.', '{"depth": 1.6, "width": 14, "height": 21, "weight": 0.3}', '9786599000324', 'Finanças', 34.32, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 29, 16, 1);
INSERT INTO public.books VALUES (33, 'Os Segredos da Mente Milionária', 2005, '1ª', '9786599000331', 176, 'Como os pensamentos e crenças sobre dinheiro influenciam a forma de ganhar, gastar e investir.', '{"depth": 1.7, "width": 14, "height": 21, "weight": 0.31}', '9786599000331', 'Finanças', 34.45, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 30, 18, 1);
INSERT INTO public.books VALUES (34, 'O Investidor Inteligente', 1949, '1ª', '9786599000348', 640, 'O clássico do investimento em valor, com a disciplina e a margem de segurança como pilares.', '{"depth": 4.6, "width": 14, "height": 21, "weight": 0.82}', '9786599000348', 'Finanças', 60.58, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 31, 16, 1);
INSERT INTO public.books VALUES (35, 'Me Poupe!', 2018, '1ª', '9786599000355', 176, 'Um guia direto para organizar o orçamento, sair das dívidas e começar a investir no Brasil.', '{"depth": 1.7, "width": 14, "height": 21, "weight": 0.31}', '9786599000355', 'Finanças', 21.85, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 32, 18, 2);
INSERT INTO public.books VALUES (36, 'Do Mil ao Milhão', 2018, '1ª', '9786599000362', 192, 'Os três pilares para enriquecer: gastar bem, investir melhor e ganhar mais.', '{"depth": 1.8, "width": 14, "height": 21, "weight": 0.33}', '9786599000362', 'Finanças', 29.77, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 33, 16, 1);
INSERT INTO public.books VALUES (37, 'A Lógica do Cisne Negro', 2007, '1ª', '9786599000379', 456, 'Como eventos raros e imprevisíveis moldam os mercados e a história, e por que subestimamos o acaso.', '{"depth": 3.5, "width": 14, "height": 21, "weight": 0.62}', '9786599000379', 'Finanças', 43.16, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 34, 19, 1);
INSERT INTO public.books VALUES (38, 'Casais Inteligentes Enriquecem Juntos', 2004, '1ª', '9786599000386', 176, 'Como planejar as finanças a dois, conciliar objetivos e construir patrimônio em família.', '{"depth": 1.7, "width": 14, "height": 21, "weight": 0.31}', '9786599000386', 'Finanças', 30.55, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 35, 18, 1);
INSERT INTO public.books VALUES (39, 'O Jeito Warren Buffett de Investir', 1994, '1ª', '9786599000393', 288, 'Os princípios que guiam as decisões de investimento de Warren Buffett, explicados com exemplos.', '{"depth": 2.4, "width": 14, "height": 21, "weight": 0.44}', '9786599000393', 'Finanças', 38.35, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 36, 20, 1);
INSERT INTO public.books VALUES (40, 'O Poder do Hábito', 2012, '1ª', '9786599000409', 408, 'Como os hábitos funcionam no cérebro e como mudá-los na vida pessoal, nas empresas e na sociedade.', '{"depth": 3.2, "width": 14, "height": 21, "weight": 0.57}', '9786599000409', 'Autoajuda', 44.51, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 37, 19, 2);
INSERT INTO public.books VALUES (41, 'Hábitos Atômicos', 2018, '1ª', '9786599000416', 320, 'Pequenas mudanças diárias que, somadas, geram grandes resultados, com um método prático para criar bons hábitos.', '{"depth": 2.6, "width": 14, "height": 21, "weight": 0.47}', '9786599000416', 'Autoajuda', 43.94, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 38, 17, 1);
INSERT INTO public.books VALUES (42, 'Mindset', 2006, '1ª', '9786599000423', 312, 'A diferença entre a mentalidade fixa e a de crescimento, e como ela afeta o aprendizado e o sucesso.', '{"depth": 2.6, "width": 14, "height": 21, "weight": 0.46}', '9786599000423', 'Autoajuda', 31.85, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 39, 19, 1);
INSERT INTO public.books VALUES (45, 'A Coragem de Ser Imperfeito', 2012, '1ª', '9786599000454', 208, 'Por que a vulnerabilidade é fonte de coragem, criatividade e conexão.', '{"depth": 1.9, "width": 14, "height": 21, "weight": 0.35}', '9786599000454', 'Autoajuda', 28.52, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 42, 18, 2);
INSERT INTO public.books VALUES (46, 'Essencialismo', 2014, '1ª', '9786599000461', 272, 'A disciplina de fazer menos, porém melhor, concentrando energia no que realmente importa.', '{"depth": 2.3, "width": 14, "height": 21, "weight": 0.42}', '9786599000461', 'Autoajuda', 37.57, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 43, 18, 1);
INSERT INTO public.books VALUES (47, 'A Sutil Arte de Ligar o F*da-se', 2016, '1ª', '9786599000478', 224, 'Uma abordagem franca e bem-humorada sobre escolher com cuidado aquilo com que vale a pena se importar.', '{"depth": 2, "width": 14, "height": 21, "weight": 0.37}', '9786599000478', 'Autoajuda', 37.05, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 44, 14, 1);
INSERT INTO public.books VALUES (48, 'Inteligência Emocional', 1995, '1ª', '9786599000485', 384, 'Como reconhecer e lidar com as próprias emoções e as dos outros pesa mais que o QI na vida.', '{"depth": 3, "width": 14, "height": 21, "weight": 0.54}', '9786599000485', 'Autoajuda', 51.09, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 45, 19, 1);
INSERT INTO public.books VALUES (49, 'Dom Casmurro', 1899, '1ª', '9786599000492', 256, 'Bentinho relembra a vida com Capitu e a dúvida que nunca o abandonou: ela o traiu ou não?', '{"depth": 2.2, "width": 14, "height": 21, "weight": 0.4}', '9786599000492', 'Clássico', 28.86, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 46, 21, 1);
INSERT INTO public.books VALUES (50, 'Memórias Póstumas de Brás Cubas', 1881, '1ª', '9786599000508', 280, 'Um defunto autor narra a própria vida com ironia, num dos marcos do realismo brasileiro.', '{"depth": 2.4, "width": 14, "height": 21, "weight": 0.43}', '9786599000508', 'Clássico', 28.40, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 46, 21, 2);
INSERT INTO public.books VALUES (51, '1984', 1949, '1ª', '9786599000515', 416, 'Num regime totalitário que vigia tudo e todos, Winston Smith ousa pensar por conta própria.', '{"depth": 3.2, "width": 14, "height": 21, "weight": 0.58}', '9786599000515', 'Clássico', 41.08, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 47, 4, 1);
INSERT INTO public.books VALUES (52, 'Orgulho e Preconceito', 1813, '1ª', '9786599000522', 424, 'Elizabeth Bennet e o orgulhoso Sr. Darcy superam as primeiras impressões numa crítica à sociedade inglesa.', '{"depth": 3.3, "width": 14, "height": 21, "weight": 0.59}', '9786599000522', 'Clássico', 47.06, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 48, 22, 1);
INSERT INTO public.books VALUES (53, 'A Revolução dos Bichos', 1945, '1ª', '9786599000539', 152, 'Os animais de uma fazenda expulsam os humanos, mas o novo governo logo repete os velhos abusos.', '{"depth": 1.5, "width": 14, "height": 21, "weight": 0.29}', '9786599000539', 'Clássico', 31.33, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 47, 4, 1);
INSERT INTO public.books VALUES (54, 'Grande Sertão: Veredas', 1956, '1ª', '9786599000546', 560, 'O jagunço Riobaldo conta sua travessia pelo sertão, seus pactos e seu amor por Diadorim.', '{"depth": 4.1, "width": 14, "height": 21, "weight": 0.74}', '9786599000546', 'Clássico', 54.47, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 49, 4, 1);
INSERT INTO public.books VALUES (55, 'Crime e Castigo', 1866, '1ª', '9786599000553', 568, 'Raskólnikov comete um assassinato e passa a ser consumido pela culpa e pelas próprias ideias.', '{"depth": 4.1, "width": 14, "height": 21, "weight": 0.74}', '9786599000553', 'Clássico', 50.26, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 50, 23, 2);
INSERT INTO public.books VALUES (56, 'Dom Quixote', 1605, '1ª', '9786599000560', 1232, 'Um fidalgo que leu romances de cavalaria demais sai pelo mundo como cavaleiro andante ao lado de Sancho Pança.', '{"depth": 8.3, "width": 14, "height": 21, "weight": 1.48}', '9786599000560', 'Clássico', 84.24, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 51, 21, 1);
INSERT INTO public.books VALUES (57, 'O Cortiço', 1890, '1ª', '9786599000577', 272, 'A vida coletiva de um cortiço no Rio de Janeiro do século XIX, retrato naturalista da sociedade da época.', '{"depth": 2.3, "width": 14, "height": 21, "weight": 0.42}', '9786599000577', 'Clássico', 31.72, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 52, 21, 1);
INSERT INTO public.books VALUES (58, 'Vidas Secas', 1938, '1ª', '9786599000584', 176, 'Uma família de retirantes atravessa o sertão nordestino fugindo da seca, em busca de sobrevivência.', '{"depth": 1.7, "width": 14, "height": 21, "weight": 0.31}', '9786599000584', 'Clássico', 28.60, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 53, 10, 1);
INSERT INTO public.books VALUES (59, 'Como Eu Era Antes de Você', 2012, '1ª', '9786599000591', 320, 'Lou vira cuidadora de Will, um jovem tetraplégico, e os dois mudam a vida um do outro.', '{"depth": 2.6, "width": 14, "height": 21, "weight": 0.47}', '9786599000591', 'Romance', 38.09, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 54, 14, 1);
INSERT INTO public.books VALUES (60, 'A Culpa é das Estrelas', 2012, '1ª', '9786599000607', 288, 'Dois adolescentes que se conhecem num grupo de apoio a pacientes com câncer vivem uma história de amor.', '{"depth": 2.4, "width": 14, "height": 21, "weight": 0.44}', '9786599000607', 'Romance', 36.68, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 55, 14, 2);
INSERT INTO public.books VALUES (61, 'Diário de uma Paixão', 1996, '1ª', '9786599000614', 240, 'Um homem lê para uma mulher a história de um amor de juventude que resistiu ao tempo e à distância.', '{"depth": 2.1, "width": 14, "height": 21, "weight": 0.38}', '9786599000614', 'Romance', 37.83, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 56, 15, 1);
INSERT INTO public.books VALUES (62, 'Os Sete Maridos de Evelyn Hugo', 2017, '1ª', '9786599000621', 360, 'Uma lendária estrela de Hollywood decide contar a verdade sobre sua vida e seus sete casamentos.', '{"depth": 2.9, "width": 14, "height": 21, "weight": 0.52}', '9786599000621', 'Romance', 46.02, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 57, 11, 1);
INSERT INTO public.books VALUES (63, 'Para Todos os Garotos que Já Amei', 2014, '1ª', '9786599000638', 320, 'As cartas secretas de amor de Lara Jean são enviadas por engano aos garotos por quem ela foi apaixonada.', '{"depth": 2.6, "width": 14, "height": 21, "weight": 0.47}', '9786599000638', 'Romance', 32.24, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 58, 14, 1);
INSERT INTO public.books VALUES (64, 'Teto para Dois', 2019, '1ª', '9786599000645', 352, 'Duas pessoas dividem um apartamento de um quarto sem nunca se encontrarem, comunicando-se por bilhetes.', '{"depth": 2.8, "width": 14, "height": 21, "weight": 0.51}', '9786599000645', 'Romance', 38.74, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 59, 14, 1);
INSERT INTO public.books VALUES (65, 'Amor & Gelato', 2016, '1ª', '9786599000652', 320, 'Após a morte da mãe, Lina vai à Itália e descobre segredos do passado num velho diário.', '{"depth": 2.6, "width": 14, "height": 21, "weight": 0.47}', '9786599000652', 'Romance', 31.97, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 60, 14, 2);
INSERT INTO public.books VALUES (68, 'O Hobbit', 1937, '1ª', '9786599000683', 336, 'Bilbo Bolseiro parte numa aventura com treze anões para recuperar um tesouro guardado pelo dragão Smaug.', '{"depth": 2.7, "width": 14, "height": 21, "weight": 0.49}', '9786599000683', 'Fantasia', 46.15, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 63, 16, 1);
INSERT INTO public.books VALUES (69, 'A Sociedade do Anel', 1954, '1ª', '9786599000690', 576, 'Frodo recebe a missão de destruir o Um Anel e parte com companheiros pela Terra-média.', '{"depth": 4.2, "width": 14, "height": 21, "weight": 0.75}', '9786599000690', 'Fantasia', 57.20, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 63, 16, 1);
INSERT INTO public.books VALUES (70, 'Harry Potter e a Pedra Filosofal', 1997, '1ª', '9786599000706', 264, 'Um garoto descobre que é bruxo e começa seus estudos na Escola de Magia e Bruxaria de Hogwarts.', '{"depth": 2.3, "width": 14, "height": 21, "weight": 0.41}', '9786599000706', 'Fantasia', 25.99, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 64, 8, 2);
INSERT INTO public.books VALUES (71, 'O Nome do Vento', 2007, '1ª', '9786599000713', 656, 'Kvothe, uma lenda viva, conta a verdadeira história de sua juventude, da tragédia à universidade de magia.', '{"depth": 4.7, "width": 14, "height": 21, "weight": 0.84}', '9786599000713', 'Fantasia', 51.61, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 65, 15, 1);
INSERT INTO public.books VALUES (72, 'A Guerra dos Tronos', 1996, '1ª', '9786599000720', 592, 'Famílias nobres disputam o Trono de Ferro enquanto uma ameaça antiga desperta além da Muralha.', '{"depth": 4.3, "width": 14, "height": 21, "weight": 0.77}', '9786599000720', 'Fantasia', 54.34, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 66, 25, 1);
INSERT INTO public.books VALUES (73, 'Duna', 1965, '1ª', '9786599000737', 680, 'Paul Atreides chega ao planeta desértico Arrakis, fonte da especiaria mais valiosa do universo.', '{"depth": 4.9, "width": 14, "height": 21, "weight": 0.87}', '9786599000737', 'Fantasia', 56.81, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 67, 26, 1);
INSERT INTO public.books VALUES (74, 'As Crônicas de Nárnia', 1950, '1ª', '9786599000744', 752, 'Crianças atravessam para o mundo mágico de Nárnia e ajudam o leão Aslan a enfrentar o mal.', '{"depth": 5.3, "width": 14, "height": 21, "weight": 0.95}', '9786599000744', 'Fantasia', 62.53, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 68, 27, 1);
INSERT INTO public.books VALUES (75, 'Percy Jackson e o Ladrão de Raios', 2005, '1ª', '9786599000751', 400, 'Percy descobre ser filho de Poseidon e precisa recuperar o raio roubado de Zeus.', '{"depth": 3.1, "width": 14, "height": 21, "weight": 0.56}', '9786599000751', 'Fantasia', 40.82, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 69, 14, 2);
INSERT INTO public.books VALUES (76, 'Mistborn: O Império Final', 2006, '1ª', '9786599000768', 608, 'Num mundo coberto de cinzas, uma jovem com poderes ligados aos metais se une a um plano para derrubar um imperador imortal.', '{"depth": 4.4, "width": 14, "height": 21, "weight": 0.79}', '9786599000768', 'Fantasia', 63.57, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 70, 28, 1);
INSERT INTO public.books VALUES (77, 'Steve Jobs', 2011, '1ª', '9786599000775', 624, 'A biografia autorizada do fundador da Apple, baseada em entrevistas com ele, familiares e colegas.', '{"depth": 4.5, "width": 14, "height": 21, "weight": 0.81}', '9786599000775', 'Biografia', 48.10, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 71, 4, 1);
INSERT INTO public.books VALUES (78, 'Einstein: Sua Vida, Seu Universo', 2007, '1ª', '9786599000782', 680, 'A vida do físico que mudou nossa compreensão do tempo e do espaço, entre a ciência e a política.', '{"depth": 4.9, "width": 14, "height": 21, "weight": 0.87}', '9786599000782', 'Biografia', 52.91, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 71, 4, 1);
INSERT INTO public.books VALUES (79, 'Eu Sou Malala', 2013, '1ª', '9786599000799', 360, 'A jovem paquistanesa que lutou pelo direito das meninas à educação e sobreviveu a um atentado.', '{"depth": 2.9, "width": 14, "height": 21, "weight": 0.52}', '9786599000799', 'Biografia', 38.22, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 72, 4, 1);
INSERT INTO public.books VALUES (80, 'O Diário de Anne Frank', 1947, '1ª', '9786599000805', 352, 'O diário de uma menina judia escondida com a família em Amsterdã durante a ocupação nazista.', '{"depth": 2.8, "width": 14, "height": 21, "weight": 0.51}', '9786599000805', 'Biografia', 37.95, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 73, 10, 2);
INSERT INTO public.books VALUES (81, 'Minha História', 2018, '1ª', '9786599000812', 464, 'A ex-primeira-dama dos Estados Unidos conta sua trajetória da infância em Chicago à Casa Branca.', '{"depth": 3.5, "width": 14, "height": 21, "weight": 0.63}', '9786599000812', 'Biografia', 47.58, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 74, 19, 1);
INSERT INTO public.books VALUES (82, 'Elon Musk', 2023, '1ª', '9786599000829', 672, 'A trajetória do empresário à frente de Tesla, SpaceX e outras empresas, com seus acertos e polêmicas.', '{"depth": 4.8, "width": 14, "height": 21, "weight": 0.86}', '9786599000829', 'Biografia', 60.32, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 71, 14, 1);
INSERT INTO public.books VALUES (83, 'Agassi: Autobiografia', 2009, '1ª', '9786599000836', 432, 'O tenista revela a relação de amor e ódio com o esporte que o levou ao topo do mundo.', '{"depth": 3.3, "width": 14, "height": 21, "weight": 0.6}', '9786599000836', 'Biografia', 49.79, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 75, 13, 1);
INSERT INTO public.books VALUES (84, 'A Marca da Vitória', 2016, '1ª', '9786599000843', 400, 'O fundador da Nike conta como transformou um pequeno negócio de tênis numa das maiores marcas do mundo.', '{"depth": 3.1, "width": 14, "height": 21, "weight": 0.56}', '9786599000843', 'Biografia', 39.26, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 76, 18, 1);
INSERT INTO public.books VALUES (85, 'Chatô: O Rei do Brasil', 1994, '1ª', '9786599000850', 736, 'A vida de Assis Chateaubriand, o magnata das comunicações que dominou a imprensa brasileira.', '{"depth": 5.2, "width": 14, "height": 21, "weight": 0.93}', '9786599000850', 'Biografia', 49.33, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 77, 4, 2);
INSERT INTO public.books VALUES (86, 'O Menino Maluquinho', 1980, '1ª', '9786599000867', 112, 'Um menino alegre e cheio de ideias que tinha o olho maior que a barriga e panela na cabeça.', '{"depth": 1.3, "width": 14, "height": 21, "weight": 0.24}', '9786599000867', 'Infantil', 25.35, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 78, 29, 1);
INSERT INTO public.books VALUES (87, 'Reinações de Narizinho', 1931, '1ª', '9786599000874', 240, 'As aventuras de Narizinho, Pedrinho e da boneca Emília no Sítio do Picapau Amarelo.', '{"depth": 2.1, "width": 14, "height": 21, "weight": 0.38}', '9786599000874', 'Infantil', 33.93, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 79, 30, 1);
INSERT INTO public.books VALUES (88, 'Alice no País das Maravilhas', 1865, '1ª', '9786599000881', 192, 'Alice segue um coelho branco até um mundo absurdo de personagens extraordinários.', '{"depth": 1.8, "width": 14, "height": 21, "weight": 0.33}', '9786599000881', 'Infantil', 36.14, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 80, 31, 1);
INSERT INTO public.books VALUES (89, 'Matilda', 1988, '1ª', '9786599000898', 256, 'Uma menina genial e apaixonada por livros descobre poderes especiais para enfrentar adultos injustos.', '{"depth": 2.2, "width": 14, "height": 21, "weight": 0.4}', '9786599000898', 'Infantil', 38.61, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 81, 27, 1);
INSERT INTO public.books VALUES (91, 'Diário de um Banana', 2007, '1ª', '9786599000911', 224, 'O diário ilustrado de Greg Heffley e suas trapalhadas no primeiro ano do ensino fundamental II.', '{"depth": 2, "width": 14, "height": 21, "weight": 0.37}', '9786599000911', 'Infantil', 27.30, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 82, 32, 1);
INSERT INTO public.books VALUES (92, 'Extraordinário', 2012, '1ª', '9786599000928', 320, 'Auggie, um menino com uma deformidade facial, enfrenta o desafio de frequentar a escola pela primeira vez.', '{"depth": 2.6, "width": 14, "height": 21, "weight": 0.47}', '9786599000928', 'Infantil', 36.92, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 83, 14, 1);
INSERT INTO public.books VALUES (93, 'Bisa Bia, Bisa Bel', 1982, '1ª', '9786599000935', 96, 'Isabel descobre uma foto da bisavó e passa a conversar com ela, misturando passado, presente e futuro.', '{"depth": 1.2, "width": 14, "height": 21, "weight": 0.23}', '9786599000935', 'Infantil', 24.44, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 84, 33, 1);
INSERT INTO public.books VALUES (94, 'A Bolsa Amarela', 1976, '1ª', '9786599000942', 136, 'Raquel esconde numa bolsa amarela suas três grandes vontades: crescer, ser garoto e escrever.', '{"depth": 1.5, "width": 14, "height": 21, "weight": 0.27}', '9786599000942', 'Infantil', 28.47, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 85, 34, 1);
INSERT INTO public.books VALUES (95, 'It: A Coisa', 1986, '1ª', '9786599000959', 1104, 'Um grupo de amigos enfrenta uma entidade que assume a forma de um palhaço na cidade de Derry.', '{"depth": 7.5, "width": 14, "height": 21, "weight": 1.33}', '9786599000959', 'Terror', 69.00, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 86, 25, 2);
INSERT INTO public.books VALUES (96, 'O Iluminado', 1977, '1ª', '9786599000966', 520, 'Jack Torrance aceita cuidar de um hotel isolado durante o inverno, e forças do lugar o levam à loucura.', '{"depth": 3.9, "width": 14, "height": 21, "weight": 0.69}', '9786599000966', 'Terror', 56.55, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 86, 25, 1);
INSERT INTO public.books VALUES (97, 'Cemitério Maldito', 1983, '1ª', '9786599000973', 424, 'Um médico descobre um antigo cemitério indígena capaz de trazer os mortos de volta, mas não como eram.', '{"depth": 3.3, "width": 14, "height": 21, "weight": 0.59}', '9786599000973', 'Terror', 49.40, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 86, 25, 1);
INSERT INTO public.books VALUES (98, 'Drácula', 1897, '1ª', '9786599000980', 576, 'O conde Drácula deixa a Transilvânia rumo a Londres, e um grupo se une para enfrentar o vampiro.', '{"depth": 4.2, "width": 14, "height": 21, "weight": 0.75}', '9786599000980', 'Terror', 45.50, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 87, 35, 1);
INSERT INTO public.books VALUES (99, 'Frankenstein', 1818, '1ª', '9786599000997', 304, 'Victor Frankenstein dá vida a uma criatura e é perseguido pelas consequências de seu ato.', '{"depth": 2.5, "width": 14, "height": 21, "weight": 0.45}', '9786599000997', 'Terror', 33.41, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 88, 35, 1);
INSERT INTO public.books VALUES (100, 'O Exorcista', 1971, '1ª', '9786599001000', 384, 'Uma menina apresenta comportamentos assustadores e dois padres tentam salvá-la de uma possessão.', '{"depth": 3, "width": 14, "height": 21, "weight": 0.54}', '9786599001000', 'Terror', 37.72, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 89, 35, 2);
INSERT INTO public.books VALUES (101, 'Caixa de Pássaros', 2014, '1ª', '9786599001017', 272, 'Num mundo onde ver algo misterioso leva à loucura, uma mãe atravessa um rio de olhos vendados com os filhos.', '{"depth": 2.3, "width": 14, "height": 21, "weight": 0.42}', '9786599001017', 'Terror', 35.62, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 90, 14, 1);
INSERT INTO public.books VALUES (43, 'O Poder do Agora', 1997, '1ª', '9786599000430', 224, 'Um guia para viver o momento presente e se libertar da ansiedade causada pelo passado e pelo futuro.', '{"depth": 2, "width": 14, "height": 21, "weight": 0.37}', '9786599000430', 'Autoajuda', 29.25, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 40, 18, 1);
INSERT INTO public.books VALUES (44, 'Como Fazer Amigos e Influenciar Pessoas', 1936, '1ª', '9786599000447', 256, 'Princípios atemporais para se relacionar melhor, conquistar a confiança das pessoas e liderar.', '{"depth": 2.2, "width": 14, "height": 21, "weight": 0.4}', '9786599000447', 'Autoajuda', 35.36, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 41, 18, 1);
INSERT INTO public.books VALUES (66, 'Eleanor & Park', 2012, '1ª', '9786599000669', 328, 'Dois adolescentes deslocados se apaixonam ao som de fitas cassete e quadrinhos nos anos 1980.', '{"depth": 2.7, "width": 14, "height": 21, "weight": 0.48}', '9786599000669', 'Romance', 38.48, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 61, 24, 1);
INSERT INTO public.books VALUES (67, 'Me Chame pelo Seu Nome', 2007, '1ª', '9786599000676', 288, 'No verão italiano de 1983, Elio se apaixona por Oliver, um estudante americano hospedado na casa da família.', '{"depth": 2.4, "width": 14, "height": 21, "weight": 0.44}', '9786599000676', 'Romance', 38.35, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 62, 14, 1);
INSERT INTO public.books VALUES (90, 'A Fantástica Fábrica de Chocolate', 1964, '1ª', '9786599000904', 208, 'Charlie ganha um bilhete dourado para visitar a misteriosa fábrica de chocolate de Willy Wonka.', '{"depth": 1.9, "width": 14, "height": 21, "weight": 0.35}', '9786599000904', 'Infantil', 33.70, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 81, 27, 2);
INSERT INTO public.books VALUES (102, 'A Assombração da Casa da Colina', 1959, '1ª', '9786599001024', 248, 'Quatro pessoas se hospedam numa mansão com fama de assombrada para investigar fenômenos sobrenaturais.', '{"depth": 2.2, "width": 14, "height": 21, "weight": 0.39}', '9786599001024', 'Terror', 36.27, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 91, 25, 1);
INSERT INTO public.books VALUES (103, 'O Bebê de Rosemary', 1967, '1ª', '9786599001031', 288, 'Uma jovem grávida passa a suspeitar que os vizinhos têm planos sinistros para o seu bebê.', '{"depth": 2.4, "width": 14, "height": 21, "weight": 0.44}', '9786599001031', 'Terror', 40.30, NULL, NULL, true, '2026-12-02 00:36:34.227635+00', '2026-12-02 00:36:45.913469+00', 92, 35, 1);


ALTER TABLE public.books ENABLE TRIGGER ALL;

--
-- Data for Name: categories; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.categories DISABLE TRIGGER ALL;

INSERT INTO public.categories VALUES (1, 'Ficção');
INSERT INTO public.categories VALUES (2, 'Suspense');
INSERT INTO public.categories VALUES (3, 'Finanças');
INSERT INTO public.categories VALUES (4, 'Autoajuda');
INSERT INTO public.categories VALUES (5, 'Clássico');
INSERT INTO public.categories VALUES (6, 'Romance');
INSERT INTO public.categories VALUES (7, 'Fantasia');
INSERT INTO public.categories VALUES (8, 'Biografia');
INSERT INTO public.categories VALUES (9, 'Infantil');
INSERT INTO public.categories VALUES (10, 'Terror');


ALTER TABLE public.categories ENABLE TRIGGER ALL;

--
-- Data for Name: book_categories; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.book_categories DISABLE TRIGGER ALL;

INSERT INTO public.book_categories VALUES (1, 1);
INSERT INTO public.book_categories VALUES (2, 1);
INSERT INTO public.book_categories VALUES (3, 2);
INSERT INTO public.book_categories VALUES (4, 1);
INSERT INTO public.book_categories VALUES (5, 2);
INSERT INTO public.book_categories VALUES (6, 2);
INSERT INTO public.book_categories VALUES (7, 3);
INSERT INTO public.book_categories VALUES (8, 1);
INSERT INTO public.book_categories VALUES (9, 4);
INSERT INTO public.book_categories VALUES (10, 4);
INSERT INTO public.book_categories VALUES (11, 5);
INSERT INTO public.book_categories VALUES (12, 2);
INSERT INTO public.book_categories VALUES (13, 1);
INSERT INTO public.book_categories VALUES (13, 5);
INSERT INTO public.book_categories VALUES (14, 1);
INSERT INTO public.book_categories VALUES (15, 1);
INSERT INTO public.book_categories VALUES (16, 1);
INSERT INTO public.book_categories VALUES (17, 1);
INSERT INTO public.book_categories VALUES (18, 1);
INSERT INTO public.book_categories VALUES (19, 1);
INSERT INTO public.book_categories VALUES (20, 1);
INSERT INTO public.book_categories VALUES (21, 1);
INSERT INTO public.book_categories VALUES (21, 6);
INSERT INTO public.book_categories VALUES (22, 2);
INSERT INTO public.book_categories VALUES (22, 10);
INSERT INTO public.book_categories VALUES (23, 2);
INSERT INTO public.book_categories VALUES (24, 2);
INSERT INTO public.book_categories VALUES (25, 2);
INSERT INTO public.book_categories VALUES (26, 2);
INSERT INTO public.book_categories VALUES (27, 2);
INSERT INTO public.book_categories VALUES (28, 2);
INSERT INTO public.book_categories VALUES (28, 5);
INSERT INTO public.book_categories VALUES (29, 2);
INSERT INTO public.book_categories VALUES (29, 5);
INSERT INTO public.book_categories VALUES (30, 2);
INSERT INTO public.book_categories VALUES (31, 3);
INSERT INTO public.book_categories VALUES (32, 3);
INSERT INTO public.book_categories VALUES (33, 3);
INSERT INTO public.book_categories VALUES (33, 4);
INSERT INTO public.book_categories VALUES (34, 3);
INSERT INTO public.book_categories VALUES (35, 3);
INSERT INTO public.book_categories VALUES (36, 3);
INSERT INTO public.book_categories VALUES (37, 3);
INSERT INTO public.book_categories VALUES (38, 3);
INSERT INTO public.book_categories VALUES (39, 3);
INSERT INTO public.book_categories VALUES (40, 4);
INSERT INTO public.book_categories VALUES (41, 4);
INSERT INTO public.book_categories VALUES (42, 4);
INSERT INTO public.book_categories VALUES (43, 4);
INSERT INTO public.book_categories VALUES (44, 4);
INSERT INTO public.book_categories VALUES (44, 5);
INSERT INTO public.book_categories VALUES (45, 4);
INSERT INTO public.book_categories VALUES (46, 4);
INSERT INTO public.book_categories VALUES (47, 4);
INSERT INTO public.book_categories VALUES (48, 4);
INSERT INTO public.book_categories VALUES (49, 5);
INSERT INTO public.book_categories VALUES (50, 5);
INSERT INTO public.book_categories VALUES (51, 5);
INSERT INTO public.book_categories VALUES (51, 1);
INSERT INTO public.book_categories VALUES (52, 5);
INSERT INTO public.book_categories VALUES (52, 6);
INSERT INTO public.book_categories VALUES (53, 5);
INSERT INTO public.book_categories VALUES (54, 5);
INSERT INTO public.book_categories VALUES (55, 5);
INSERT INTO public.book_categories VALUES (56, 5);
INSERT INTO public.book_categories VALUES (57, 5);
INSERT INTO public.book_categories VALUES (58, 5);
INSERT INTO public.book_categories VALUES (59, 6);
INSERT INTO public.book_categories VALUES (60, 6);
INSERT INTO public.book_categories VALUES (61, 6);
INSERT INTO public.book_categories VALUES (62, 6);
INSERT INTO public.book_categories VALUES (63, 6);
INSERT INTO public.book_categories VALUES (64, 6);
INSERT INTO public.book_categories VALUES (65, 6);
INSERT INTO public.book_categories VALUES (66, 6);
INSERT INTO public.book_categories VALUES (67, 6);
INSERT INTO public.book_categories VALUES (68, 7);
INSERT INTO public.book_categories VALUES (68, 5);
INSERT INTO public.book_categories VALUES (69, 7);
INSERT INTO public.book_categories VALUES (70, 7);
INSERT INTO public.book_categories VALUES (70, 9);
INSERT INTO public.book_categories VALUES (71, 7);
INSERT INTO public.book_categories VALUES (72, 7);
INSERT INTO public.book_categories VALUES (73, 7);
INSERT INTO public.book_categories VALUES (73, 1);
INSERT INTO public.book_categories VALUES (74, 7);
INSERT INTO public.book_categories VALUES (74, 9);
INSERT INTO public.book_categories VALUES (75, 7);
INSERT INTO public.book_categories VALUES (75, 9);
INSERT INTO public.book_categories VALUES (76, 7);
INSERT INTO public.book_categories VALUES (77, 8);
INSERT INTO public.book_categories VALUES (78, 8);
INSERT INTO public.book_categories VALUES (79, 8);
INSERT INTO public.book_categories VALUES (80, 8);
INSERT INTO public.book_categories VALUES (80, 5);
INSERT INTO public.book_categories VALUES (81, 8);
INSERT INTO public.book_categories VALUES (82, 8);
INSERT INTO public.book_categories VALUES (83, 8);
INSERT INTO public.book_categories VALUES (84, 8);
INSERT INTO public.book_categories VALUES (84, 3);
INSERT INTO public.book_categories VALUES (85, 8);
INSERT INTO public.book_categories VALUES (86, 9);
INSERT INTO public.book_categories VALUES (87, 9);
INSERT INTO public.book_categories VALUES (87, 5);
INSERT INTO public.book_categories VALUES (88, 9);
INSERT INTO public.book_categories VALUES (88, 5);
INSERT INTO public.book_categories VALUES (89, 9);
INSERT INTO public.book_categories VALUES (90, 9);
INSERT INTO public.book_categories VALUES (91, 9);
INSERT INTO public.book_categories VALUES (92, 9);
INSERT INTO public.book_categories VALUES (93, 9);
INSERT INTO public.book_categories VALUES (94, 9);
INSERT INTO public.book_categories VALUES (95, 10);
INSERT INTO public.book_categories VALUES (96, 10);
INSERT INTO public.book_categories VALUES (97, 10);
INSERT INTO public.book_categories VALUES (98, 10);
INSERT INTO public.book_categories VALUES (98, 5);
INSERT INTO public.book_categories VALUES (99, 10);
INSERT INTO public.book_categories VALUES (99, 5);
INSERT INTO public.book_categories VALUES (100, 10);
INSERT INTO public.book_categories VALUES (101, 10);
INSERT INTO public.book_categories VALUES (101, 2);
INSERT INTO public.book_categories VALUES (102, 10);
INSERT INTO public.book_categories VALUES (103, 10);


ALTER TABLE public.book_categories ENABLE TRIGGER ALL;

--
-- Data for Name: book_status_categories; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.book_status_categories DISABLE TRIGGER ALL;

INSERT INTO public.book_status_categories VALUES (1, 'FORA DE MERCADO', 'INACTIVATION');
INSERT INTO public.book_status_categories VALUES (2, 'Edição esgotada na editora', 'INACTIVATION');
INSERT INTO public.book_status_categories VALUES (3, 'Erro de cadastro', 'INACTIVATION');
INSERT INTO public.book_status_categories VALUES (4, 'Produto descontinuado', 'INACTIVATION');
INSERT INTO public.book_status_categories VALUES (5, 'Outros', 'INACTIVATION');
INSERT INTO public.book_status_categories VALUES (6, 'Reposição de estoque', 'ACTIVATION');
INSERT INTO public.book_status_categories VALUES (7, 'Retorno ao mercado', 'ACTIVATION');
INSERT INTO public.book_status_categories VALUES (8, 'Correção de cadastro', 'ACTIVATION');
INSERT INTO public.book_status_categories VALUES (9, 'Outros', 'ACTIVATION');


ALTER TABLE public.book_status_categories ENABLE TRIGGER ALL;

--
-- Data for Name: book_status_changes; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.book_status_changes DISABLE TRIGGER ALL;



ALTER TABLE public.book_status_changes ENABLE TRIGGER ALL;

--
-- Data for Name: chat_messages; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.chat_messages DISABLE TRIGGER ALL;

INSERT INTO public.chat_messages VALUES (1, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “Mulher em Queda”, de Colleen Hoover (Suspense, R$ 39,00). Lançamento recente da autora best-seller mundial, mesclando relacionamento intenso, segredos do passado e reviravoltas. Quer saber mais?', '[12]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 12:00:00+00', '2026-11-01 12:00:00+00', 2);
INSERT INTO public.chat_messages VALUES (2, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “A Psicologia Financeira”, de Morgan Housel (Finanças, R$ 36,80). Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças.', '[7]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 12:00:00+00', '2026-11-03 12:00:00+00', 2);
INSERT INTO public.chat_messages VALUES (3, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “Nunca Minta”, de Freida McFadden (Suspense, R$ 33,80). Um thriller que entrelaça passado e presente em uma história repleta de mistérios e revelações surpreendentes. Posso ajudar em algo mais?', '[5]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 12:00:00+00', '2026-11-05 12:00:00+00', 2);
INSERT INTO public.chat_messages VALUES (4, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “O Pequeno Príncipe”, de Antoine de Saint-Exupéry (Clássico, R$ 19,50). A história do pequeno príncipe que viaja pelo universo e aprende sobre amor, amizade e o essencial invisível aos olhos.', '[11]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 12:00:00+00', '2026-11-07 12:00:00+00', 2);
INSERT INTO public.chat_messages VALUES (5, 'massa-de-dados', 'Do que fala o livro Verity?', '“Verity”, de Colleen Hoover (Suspense): Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido. Ele custa R$ 36,40.', '[3]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 12:00:00+00', '2026-11-09 12:00:00+00', 2);
INSERT INTO public.chat_messages VALUES (6, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “Mulheres que Correm com os Lobos”, de Clarissa Pinkola Estés (Autoajuda, R$ 49,40). Clássico sobre o arquétipo da Mulher Selvagem e o resgate do instinto feminino através de mitos e histórias. Quer saber mais?', '[9]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 13:00:00+00', '2026-11-01 13:00:00+00', 3);
INSERT INTO public.chat_messages VALUES (7, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “Verity”, de Colleen Hoover (Suspense, R$ 36,40). Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido.', '[3]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 13:00:00+00', '2026-11-03 13:00:00+00', 3);
INSERT INTO public.chat_messages VALUES (8, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “As 48 Leis do Poder”, de Robert Greene (Autoajuda, R$ 44,20). Um guia sobre estratégia e poder, reunindo lições históricas sobre como pessoas bem-sucedidas alcançam e mantêm influência. Posso ajudar em algo mais?', '[10]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 13:00:00+00', '2026-11-05 13:00:00+00', 3);
INSERT INTO public.chat_messages VALUES (9, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “Mulher em Queda”, de Colleen Hoover (Suspense, R$ 39,00). Lançamento recente da autora best-seller mundial, mesclando relacionamento intenso, segredos do passado e reviravoltas.', '[12]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 13:00:00+00', '2026-11-07 13:00:00+00', 3);
INSERT INTO public.chat_messages VALUES (10, 'massa-de-dados', 'Do que fala o livro A Psicologia Financeira?', '“A Psicologia Financeira”, de Morgan Housel (Finanças): Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças. Ele custa R$ 36,80.', '[7]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 13:00:00+00', '2026-11-09 13:00:00+00', 3);
INSERT INTO public.chat_messages VALUES (11, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “A Cabeça do Santo”, de Socorro Acioli (Ficção, R$ 28,60). Um jovem descobre o dom de ouvir as preces das mulheres para Santo Antônio, numa jornada pelo sertão do Ceará. Quer saber mais?', '[4]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 14:00:00+00', '2026-11-01 14:00:00+00', 4);
INSERT INTO public.chat_messages VALUES (12, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “As 48 Leis do Poder”, de Robert Greene (Autoajuda, R$ 44,20). Um guia sobre estratégia e poder, reunindo lições históricas sobre como pessoas bem-sucedidas alcançam e mantêm influência.', '[10]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 14:00:00+00', '2026-11-03 14:00:00+00', 4);
INSERT INTO public.chat_messages VALUES (13, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “A Biblioteca da Meia-Noite”, de Matt Haig (Ficção, R$ 31,20). Entre a vida e a morte existe uma biblioteca, e cada livro nela dá a chance de experimentar como teria sido viver de outra forma. Posso ajudar em algo mais?', '[8]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 14:00:00+00', '2026-11-05 14:00:00+00', 4);
INSERT INTO public.chat_messages VALUES (14, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “A Empregada”, de Freida McFadden (Suspense, R$ 35,10). Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo.', '[6]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 14:00:00+00', '2026-11-07 14:00:00+00', 4);
INSERT INTO public.chat_messages VALUES (15, 'massa-de-dados', 'Do que fala o livro O Pequeno Príncipe?', '“O Pequeno Príncipe”, de Antoine de Saint-Exupéry (Clássico): A história do pequeno príncipe que viaja pelo universo e aprende sobre amor, amizade e o essencial invisível aos olhos. Ele custa R$ 19,50.', '[11]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 14:00:00+00', '2026-11-09 14:00:00+00', 4);
INSERT INTO public.chat_messages VALUES (16, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “To Kill a Mockingbird”, de Harper Lee (Ficção, R$ 23,40). A gripping tale of racial injustice and childhood innocence in the American South. Quer saber mais?', '[2]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 15:00:00+00', '2026-11-01 15:00:00+00', 5);
INSERT INTO public.chat_messages VALUES (17, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “A Psicologia Financeira”, de Morgan Housel (Finanças, R$ 36,80). Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças.', '[7]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 15:00:00+00', '2026-11-03 15:00:00+00', 5);
INSERT INTO public.chat_messages VALUES (18, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “O Pequeno Príncipe”, de Antoine de Saint-Exupéry (Clássico, R$ 19,50). A história do pequeno príncipe que viaja pelo universo e aprende sobre amor, amizade e o essencial invisível aos olhos. Posso ajudar em algo mais?', '[11]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 15:00:00+00', '2026-11-05 15:00:00+00', 5);
INSERT INTO public.chat_messages VALUES (19, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “Nunca Minta”, de Freida McFadden (Suspense, R$ 33,80). Um thriller que entrelaça passado e presente em uma história repleta de mistérios e revelações surpreendentes.', '[5]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 15:00:00+00', '2026-11-07 15:00:00+00', 5);
INSERT INTO public.chat_messages VALUES (20, 'massa-de-dados', 'Do que fala o livro The Great Gatsby?', '“The Great Gatsby”, de F. Scott Fitzgerald (Ficção): A novel set in the Jazz Age that tells the story of Jay Gatsby and his unrequited love for Daisy Buchanan. Ele custa R$ 32,50.', '[1]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 15:00:00+00', '2026-11-09 15:00:00+00', 5);
INSERT INTO public.chat_messages VALUES (21, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “A Empregada”, de Freida McFadden (Suspense, R$ 35,10). Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo. Quer saber mais?', '[6]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 16:00:00+00', '2026-11-01 16:00:00+00', 6);
INSERT INTO public.chat_messages VALUES (22, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “Mulheres que Correm com os Lobos”, de Clarissa Pinkola Estés (Autoajuda, R$ 49,40). Clássico sobre o arquétipo da Mulher Selvagem e o resgate do instinto feminino através de mitos e histórias.', '[9]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 16:00:00+00', '2026-11-03 16:00:00+00', 6);
INSERT INTO public.chat_messages VALUES (23, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “Nunca Minta”, de Freida McFadden (Suspense, R$ 33,80). Um thriller que entrelaça passado e presente em uma história repleta de mistérios e revelações surpreendentes. Posso ajudar em algo mais?', '[5]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 16:00:00+00', '2026-11-05 16:00:00+00', 6);
INSERT INTO public.chat_messages VALUES (24, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “To Kill a Mockingbird”, de Harper Lee (Ficção, R$ 23,40). A gripping tale of racial injustice and childhood innocence in the American South.', '[2]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 16:00:00+00', '2026-11-07 16:00:00+00', 6);
INSERT INTO public.chat_messages VALUES (25, 'massa-de-dados', 'Do que fala o livro Verity?', '“Verity”, de Colleen Hoover (Suspense): Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido. Ele custa R$ 36,40.', '[3]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 16:00:00+00', '2026-11-09 16:00:00+00', 6);
INSERT INTO public.chat_messages VALUES (26, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “A Psicologia Financeira”, de Morgan Housel (Finanças, R$ 36,80). Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças. Quer saber mais?', '[7]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 17:00:00+00', '2026-11-01 17:00:00+00', 7);
INSERT INTO public.chat_messages VALUES (27, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “A Empregada”, de Freida McFadden (Suspense, R$ 35,10). Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo.', '[6]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 17:00:00+00', '2026-11-03 17:00:00+00', 7);
INSERT INTO public.chat_messages VALUES (28, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “O Pequeno Príncipe”, de Antoine de Saint-Exupéry (Clássico, R$ 19,50). A história do pequeno príncipe que viaja pelo universo e aprende sobre amor, amizade e o essencial invisível aos olhos. Posso ajudar em algo mais?', '[11]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 17:00:00+00', '2026-11-05 17:00:00+00', 7);
INSERT INTO public.chat_messages VALUES (29, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “Verity”, de Colleen Hoover (Suspense, R$ 36,40). Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido.', '[3]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 17:00:00+00', '2026-11-07 17:00:00+00', 7);
INSERT INTO public.chat_messages VALUES (30, 'massa-de-dados', 'Do que fala o livro Mulheres que Correm com os Lobos?', '“Mulheres que Correm com os Lobos”, de Clarissa Pinkola Estés (Autoajuda): Clássico sobre o arquétipo da Mulher Selvagem e o resgate do instinto feminino através de mitos e histórias. Ele custa R$ 49,40.', '[9]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 17:00:00+00', '2026-11-09 17:00:00+00', 7);
INSERT INTO public.chat_messages VALUES (31, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “Verity”, de Colleen Hoover (Suspense, R$ 36,40). Uma escritora contratada para terminar a série de uma colega incapacitada encontra revelações perturbadoras num manuscrito escondido. Quer saber mais?', '[3]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 18:00:00+00', '2026-11-01 18:00:00+00', 8);
INSERT INTO public.chat_messages VALUES (32, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “As 48 Leis do Poder”, de Robert Greene (Autoajuda, R$ 44,20). Um guia sobre estratégia e poder, reunindo lições históricas sobre como pessoas bem-sucedidas alcançam e mantêm influência.', '[10]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 18:00:00+00', '2026-11-03 18:00:00+00', 8);
INSERT INTO public.chat_messages VALUES (33, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “Mulher em Queda”, de Colleen Hoover (Suspense, R$ 39,00). Lançamento recente da autora best-seller mundial, mesclando relacionamento intenso, segredos do passado e reviravoltas. Posso ajudar em algo mais?', '[12]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 18:00:00+00', '2026-11-05 18:00:00+00', 8);
INSERT INTO public.chat_messages VALUES (34, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “A Psicologia Financeira”, de Morgan Housel (Finanças, R$ 36,80). Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças.', '[7]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 18:00:00+00', '2026-11-07 18:00:00+00', 8);
INSERT INTO public.chat_messages VALUES (35, 'massa-de-dados', 'Do que fala o livro A Empregada?', '“A Empregada”, de Freida McFadden (Suspense): Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo. Ele custa R$ 35,10.', '[6]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 18:00:00+00', '2026-11-09 18:00:00+00', 8);
INSERT INTO public.chat_messages VALUES (36, 'massa-de-dados', 'Me recomenda um livro?', 'Pelo que você costuma comprar, recomendo “Mulheres que Correm com os Lobos”, de Clarissa Pinkola Estés (Autoajuda, R$ 49,40). Clássico sobre o arquétipo da Mulher Selvagem e o resgate do instinto feminino através de mitos e histórias. Quer saber mais?', '[9]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-01 19:00:00+00', '2026-11-01 19:00:00+00', 9);
INSERT INTO public.chat_messages VALUES (37, 'massa-de-dados', 'Tem alguma novidade pra mim?', 'Uma novidade que está saindo bastante é “Mulher em Queda”, de Colleen Hoover (Suspense, R$ 39,00). Lançamento recente da autora best-seller mundial, mesclando relacionamento intenso, segredos do passado e reviravoltas.', '[12]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-03 19:00:00+00', '2026-11-03 19:00:00+00', 9);
INSERT INTO public.chat_messages VALUES (38, 'massa-de-dados', 'Quero mais uma sugestão.', 'Combinando com as suas últimas compras, outra boa opção é “The Great Gatsby”, de F. Scott Fitzgerald (Ficção, R$ 32,50). A novel set in the Jazz Age that tells the story of Jay Gatsby and his unrequited love for Daisy Buchanan. Posso ajudar em algo mais?', '[1]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-05 19:00:00+00', '2026-11-05 19:00:00+00', 9);
INSERT INTO public.chat_messages VALUES (39, 'massa-de-dados', 'O que mais você indica?', 'Você pode gostar de “A Empregada”, de Freida McFadden (Suspense, R$ 35,10). Um thriller psicológico sobre uma empregada doméstica que esconde um segredo capaz de mudar tudo.', '[6]', 'gemini-2.5-flash', NULL, 'NOT_USEFUL', '2026-11-07 19:00:00+00', '2026-11-07 19:00:00+00', 9);
INSERT INTO public.chat_messages VALUES (40, 'massa-de-dados', 'Do que fala o livro A Psicologia Financeira?', '“A Psicologia Financeira”, de Morgan Housel (Finanças): Lições atemporais sobre riqueza, ganância e felicidade, mostrando como o comportamento pesa mais que o conhecimento técnico nas finanças. Ele custa R$ 36,80.', '[7]', 'gemini-2.5-flash', NULL, 'USEFUL', '2026-11-09 19:00:00+00', '2026-11-09 19:00:00+00', 9);


ALTER TABLE public.chat_messages ENABLE TRIGGER ALL;

--
-- Data for Name: chatbot_training_runs; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.chatbot_training_runs DISABLE TRIGGER ALL;

INSERT INTO public.chatbot_training_runs VALUES (1, 'SUCCEEDED', 'AUTO', 'unsloth/gemma-3-1b-it', 'carlafranco123/bom-capitulo-chatbot-treino', 'https://www.kaggle.com/code/carlafranco123/bom-capitulo-chatbot-treino', 'C:\Users\caarl\bom-capitulo-api\chatbot-models\treinamento-1', 'bom-capitulo-chatbot-1', '{"runId": 1, "epochs": 3, "baseModel": "unsloth/gemma-3-1b-it", "trainLoss": 0.1505270253246029, "trainExamples": 936, "validationLoss": 0.02750556915998459, "validationExamples": 103}', '2026-11-22 00:44:05.843+00', 585, 40, 936, 103, 964, 40, 35, 0, 1, NULL, '2026-11-22 00:44:05.881817+00', '2026-11-22 21:53:00.054+00');
INSERT INTO public.chatbot_training_runs VALUES (2, 'SUCCEEDED', 'MANUAL', 'unsloth/gemma-3-1b-it', 'carlafranco123/bom-capitulo-chatbot-treino', 'https://www.kaggle.com/code/carlafranco123/bom-capitulo-chatbot-treino', 'C:\Users\caarl\bom-capitulo-api\chatbot-models\treinamento-2', 'bom-capitulo-chatbot-2', '{"runId": 2, "epochs": 3, "baseModel": "unsloth/gemma-3-1b-it", "trainLoss": 0.3690258735229099, "trainExamples": 321, "validationLoss": 0.12696215510368347, "validationExamples": 35}', '2026-11-22 22:11:06.633+00', 585, 40, 321, 35, 240, 40, 34, 42, 1, NULL, '2026-11-22 22:11:06.667722+00', '2026-11-22 23:19:28.655+00');
INSERT INTO public.chatbot_training_runs VALUES (3, 'SUCCEEDED', 'MANUAL', 'unsloth/gemma-3-1b-it', 'carlafranco123/bom-capitulo-chatbot-treino', 'https://www.kaggle.com/code/carlafranco123/bom-capitulo-chatbot-treino', 'C:\Users\caarl\bom-capitulo-api\chatbot-models\treinamento-3', 'bom-capitulo-chatbot-3', '{"runId": 3, "epochs": 3, "baseModel": "unsloth/gemma-3-1b-it", "trainLoss": 0.35180358423127067, "trainExamples": 321, "validationLoss": 0.10847437381744385, "validationExamples": 35}', '2026-11-22 23:32:55.456+00', 585, 40, 321, 35, 240, 40, 34, 42, 2, NULL, '2026-11-22 23:32:55.682055+00', '2026-11-23 00:28:15.365+00');
INSERT INTO public.chatbot_training_runs VALUES (4, 'SUCCEEDED', 'MANUAL', 'unsloth/gemma-3-1b-it', 'carlafranco123/bom-capitulo-chatbot-treino', 'https://www.kaggle.com/code/carlafranco123/bom-capitulo-chatbot-treino', 'C:\Users\caarl\bom-capitulo-api\chatbot-models\treinamento-4', 'bom-capitulo-chatbot-4', '{"runId": 4, "epochs": 3, "baseModel": "unsloth/gemma-3-1b-it", "trainLoss": 0.2992541619266073, "trainExamples": 376, "validationLoss": 0.0824306532740593, "validationExamples": 41}', '2026-11-23 00:30:59.046+00', 585, 40, 376, 41, 305, 40, 34, 38, 2, NULL, '2026-11-23 00:30:59.113407+00', '2026-11-23 09:17:19.749+00');
INSERT INTO public.chatbot_training_runs VALUES (5, 'SUCCEEDED', 'MANUAL', 'unsloth/gemma-3-1b-it', 'carlafranco123/bom-capitulo-chatbot-treino', 'https://www.kaggle.com/code/carlafranco123/bom-capitulo-chatbot-treino', 'C:\Users\caarl\bom-capitulo-api\chatbot-models\treinamento-5', 'bom-capitulo-chatbot-5', '{"runId": 5, "epochs": 3, "baseModel": "unsloth/gemma-3-1b-it", "trainLoss": 0.4015207509199778, "trainExamples": 469, "validationLoss": 0.17147621512413025, "validationExamples": 52}', '2026-11-24 00:11:54.735+00', 597, 40, 469, 52, 318, 40, 125, 38, 3, NULL, '2026-11-24 00:11:54.939317+00', '2026-11-24 01:12:51.638+00');
INSERT INTO public.chatbot_training_runs VALUES (6, 'SUCCEEDED', 'MANUAL', 'unsloth/gemma-3-1b-it', 'carlafranco123/bom-capitulo-chatbot-treino', 'https://www.kaggle.com/code/carlafranco123/bom-capitulo-chatbot-treino', 'C:\Users\caarl\bom-capitulo-api\chatbot-models\treinamento-6', 'bom-capitulo-chatbot-6', '{"runId": 6, "epochs": 3, "baseModel": "unsloth/gemma-3-1b-it", "trainLoss": 0.3950480694572131, "trainExamples": 478, "validationLoss": 0.17313332855701447, "validationExamples": 53}', '2026-11-24 02:11:27.127+00', 618, 50, 478, 53, 318, 50, 125, 38, 3, NULL, '2026-11-24 02:11:27.327106+00', '2026-11-24 22:33:52.757+00');


ALTER TABLE public.chatbot_training_runs ENABLE TRIGGER ALL;

--
-- Data for Name: coupons; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.coupons DISABLE TRIGGER ALL;

INSERT INTO public.coupons VALUES (1, 'PROMO10', 'PROMOTIONAL', 10.00, false, NULL, '2026-12-02 00:36:35.336722', NULL);
INSERT INTO public.coupons VALUES (2, 'PROMO15', 'PROMOTIONAL', 15.00, false, NULL, '2026-12-02 00:36:35.339966', NULL);
INSERT INTO public.coupons VALUES (3, 'PROMO30', 'PROMOTIONAL', 30.00, false, NULL, '2026-12-02 00:36:35.341872', NULL);


ALTER TABLE public.coupons ENABLE TRIGGER ALL;

--
-- Data for Name: credit_cards; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.credit_cards DISABLE TRIGGER ALL;



ALTER TABLE public.credit_cards ENABLE TRIGGER ALL;

--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.orders DISABLE TRIGGER ALL;

INSERT INTO public.orders VALUES (1, 'DELIVERED', NULL, 97.50, 0.00, 97.50, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 3, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 97.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-11-05 13:00:00', '2025-11-05 13:00:00', 1);
INSERT INTO public.orders VALUES (2, 'DELIVERED', NULL, 72.80, 0.00, 72.80, '[{"title": "Verity", "bookId": 3, "quantity": 2, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 72.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-11-05 13:00:00', '2025-11-05 13:00:00', 1);
INSERT INTO public.orders VALUES (3, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-11-05 13:00:00', '2025-11-05 13:00:00', 1);
INSERT INTO public.orders VALUES (4, 'DELIVERED', NULL, 78.00, 0.00, 78.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 4, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 78, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-11-05 13:00:00', '2025-11-05 13:00:00', 1);
INSERT INTO public.orders VALUES (5, 'IN_TRANSIT', NULL, 65.00, 0.00, 65.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 2, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 65, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-11-15 19:00:00', '2025-11-15 19:00:00', 1);
INSERT INTO public.orders VALUES (6, 'DELIVERED', NULL, 224.50, 0.00, 224.50, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 5, "unitPrice": 44.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 224.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-12-06 13:00:00', '2025-12-06 13:00:00', 1);
INSERT INTO public.orders VALUES (7, 'DELIVERED', NULL, 159.60, 0.00, 159.60, '[{"title": "A Empregada", "bookId": 6, "quantity": 4, "unitPrice": 39.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 159.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-12-06 13:00:00', '2025-12-06 13:00:00', 1);
INSERT INTO public.orders VALUES (8, 'DELIVERED', NULL, 99.80, 0.00, 99.80, '[{"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 2, "unitPrice": 49.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 99.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-12-06 13:00:00', '2025-12-06 13:00:00', 1);
INSERT INTO public.orders VALUES (9, 'DELIVERED', NULL, 117.00, 0.00, 117.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 6, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 117, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-12-06 13:00:00', '2025-12-06 13:00:00', 1);
INSERT INTO public.orders VALUES (10, 'APPROVED', NULL, 72.80, 0.00, 72.80, '[{"title": "Verity", "bookId": 3, "quantity": 2, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 72.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2025-12-15 19:00:00', '2025-12-15 19:00:00', 1);
INSERT INTO public.orders VALUES (11, 'DELIVERED', NULL, 65.00, 0.00, 65.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 2, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 65, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-07 13:00:00', '2026-01-07 13:00:00', 1);
INSERT INTO public.orders VALUES (12, 'DELIVERED', NULL, 109.20, 0.00, 109.20, '[{"title": "Verity", "bookId": 3, "quantity": 3, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 109.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-07 13:00:00', '2026-01-07 13:00:00', 1);
INSERT INTO public.orders VALUES (13, 'DELIVERED', NULL, 73.60, 0.00, 73.60, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 2, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 73.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-07 13:00:00', '2026-01-07 13:00:00', 1);
INSERT INTO public.orders VALUES (14, 'DELIVERED', NULL, 54.90, 0.00, 54.90, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 1, "unitPrice": 54.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 54.9, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-07 13:00:00', '2026-01-07 13:00:00', 1);
INSERT INTO public.orders VALUES (15, 'DELIVERED', NULL, 19.50, 0.00, 19.50, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 1, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 19.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-07 13:00:00', '2026-01-07 13:00:00', 1);
INSERT INTO public.orders VALUES (16, 'REJECTED', 'Cartão final 0000 recusado pela operadora', 73.60, 0.00, 73.60, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 2, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 73.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-15 19:00:00', '2026-01-15 19:00:00', 1);
INSERT INTO public.orders VALUES (17, 'DELIVERED', NULL, 179.60, 0.00, 179.60, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 4, "unitPrice": 44.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 179.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-08 13:00:00', '2026-02-08 13:00:00', 1);
INSERT INTO public.orders VALUES (18, 'DELIVERED', NULL, 39.90, 0.00, 39.90, '[{"title": "A Empregada", "bookId": 6, "quantity": 1, "unitPrice": 39.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39.9, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-08 13:00:00', '2026-02-08 13:00:00', 1);
INSERT INTO public.orders VALUES (19, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-08 13:00:00', '2026-02-08 13:00:00', 1);
INSERT INTO public.orders VALUES (20, 'DELIVERED', NULL, 39.00, 0.00, 39.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 2, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-08 13:00:00', '2026-02-08 13:00:00', 1);
INSERT INTO public.orders VALUES (21, 'EXCHANGED', NULL, 109.80, 0.00, 109.80, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 2, "unitPrice": 54.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 109.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-15 19:00:00', '2026-02-15 19:00:00', 1);
INSERT INTO public.orders VALUES (22, 'DELIVERED', NULL, 195.00, 0.00, 195.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 6, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 195, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-09 13:00:00', '2026-03-09 13:00:00', 1);
INSERT INTO public.orders VALUES (23, 'DELIVERED', NULL, 72.80, 0.00, 72.80, '[{"title": "Verity", "bookId": 3, "quantity": 2, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 72.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-09 13:00:00', '2026-03-09 13:00:00', 1);
INSERT INTO public.orders VALUES (24, 'DELIVERED', NULL, 164.70, 0.00, 164.70, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 3, "unitPrice": 54.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 164.7, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-09 13:00:00', '2026-03-09 13:00:00', 1);
INSERT INTO public.orders VALUES (25, 'DELIVERED', NULL, 19.50, 0.00, 19.50, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 1, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 19.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-09 13:00:00', '2026-03-09 13:00:00', 1);
INSERT INTO public.orders VALUES (26, 'IN_TRANSIT', NULL, 39.00, 0.00, 39.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 2, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-15 19:00:00', '2026-03-15 19:00:00', 1);
INSERT INTO public.orders VALUES (27, 'DELIVERED', NULL, 134.70, 0.00, 134.70, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 3, "unitPrice": 44.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 134.7, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-10 13:00:00', '2026-04-10 13:00:00', 1);
INSERT INTO public.orders VALUES (28, 'DELIVERED', NULL, 199.50, 0.00, 199.50, '[{"title": "A Empregada", "bookId": 6, "quantity": 5, "unitPrice": 39.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 199.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-10 13:00:00', '2026-04-10 13:00:00', 1);
INSERT INTO public.orders VALUES (29, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-10 13:00:00', '2026-04-10 13:00:00', 1);
INSERT INTO public.orders VALUES (30, 'DELIVERED', NULL, 49.90, 0.00, 49.90, '[{"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 1, "unitPrice": 49.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 49.9, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-10 13:00:00', '2026-04-10 13:00:00', 1);
INSERT INTO public.orders VALUES (31, 'DELIVERED', NULL, 39.00, 0.00, 39.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 2, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-10 13:00:00', '2026-04-10 13:00:00', 1);
INSERT INTO public.orders VALUES (32, 'APPROVED', NULL, 65.00, 0.00, 65.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 2, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 65, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-15 19:00:00', '2026-04-15 19:00:00', 1);
INSERT INTO public.orders VALUES (33, 'DELIVERED', NULL, 130.00, 0.00, 130.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 4, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 130, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-11 13:00:00', '2026-05-11 13:00:00', 1);
INSERT INTO public.orders VALUES (34, 'DELIVERED', NULL, 109.20, 0.00, 109.20, '[{"title": "Verity", "bookId": 3, "quantity": 3, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 109.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-11 13:00:00', '2026-05-11 13:00:00', 1);
INSERT INTO public.orders VALUES (35, 'DELIVERED', NULL, 73.60, 0.00, 73.60, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 2, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 73.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-11 13:00:00', '2026-05-11 13:00:00', 1);
INSERT INTO public.orders VALUES (36, 'DELIVERED', NULL, 58.50, 0.00, 58.50, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 3, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 58.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-11 13:00:00', '2026-05-11 13:00:00', 1);
INSERT INTO public.orders VALUES (37, 'REJECTED', 'Cartão final 0000 recusado pela operadora', 72.80, 0.00, 72.80, '[{"title": "Verity", "bookId": 3, "quantity": 2, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 72.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-15 19:00:00', '2026-05-15 19:00:00', 1);
INSERT INTO public.orders VALUES (38, 'DELIVERED', NULL, 224.50, 0.00, 224.50, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 5, "unitPrice": 44.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 224.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-12 13:00:00', '2026-06-12 13:00:00', 1);
INSERT INTO public.orders VALUES (39, 'DELIVERED', NULL, 79.80, 0.00, 79.80, '[{"title": "A Empregada", "bookId": 6, "quantity": 2, "unitPrice": 39.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 79.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-12 13:00:00', '2026-06-12 13:00:00', 1);
INSERT INTO public.orders VALUES (40, 'DELIVERED', NULL, 99.80, 0.00, 99.80, '[{"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 2, "unitPrice": 49.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 99.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-12 13:00:00', '2026-06-12 13:00:00', 1);
INSERT INTO public.orders VALUES (41, 'DELIVERED', NULL, 19.50, 0.00, 19.50, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 1, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 19.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-12 13:00:00', '2026-06-12 13:00:00', 1);
INSERT INTO public.orders VALUES (42, 'EXCHANGED', NULL, 73.60, 0.00, 73.60, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 2, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 73.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-15 19:00:00', '2026-06-15 19:00:00', 1);
INSERT INTO public.orders VALUES (43, 'DELIVERED', NULL, 65.00, 0.00, 65.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 2, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 65, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-13 13:00:00', '2026-07-13 13:00:00', 1);
INSERT INTO public.orders VALUES (44, 'DELIVERED', NULL, 145.60, 0.00, 145.60, '[{"title": "Verity", "bookId": 3, "quantity": 4, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 145.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-13 13:00:00', '2026-07-13 13:00:00', 1);
INSERT INTO public.orders VALUES (45, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-13 13:00:00', '2026-07-13 13:00:00', 1);
INSERT INTO public.orders VALUES (46, 'DELIVERED', NULL, 54.90, 0.00, 54.90, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 1, "unitPrice": 54.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 54.9, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-13 13:00:00', '2026-07-13 13:00:00', 1);
INSERT INTO public.orders VALUES (47, 'DELIVERED', NULL, 39.00, 0.00, 39.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 2, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-13 13:00:00', '2026-07-13 13:00:00', 1);
INSERT INTO public.orders VALUES (48, 'IN_TRANSIT', NULL, 109.80, 0.00, 109.80, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 2, "unitPrice": 54.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 109.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-15 19:00:00', '2026-07-15 19:00:00', 1);
INSERT INTO public.orders VALUES (49, 'DELIVERED', NULL, 269.40, 0.00, 269.40, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 6, "unitPrice": 44.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 269.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-08-14 13:00:00', '2026-08-14 13:00:00', 1);
INSERT INTO public.orders VALUES (50, 'DELIVERED', NULL, 119.70, 0.00, 119.70, '[{"title": "A Empregada", "bookId": 6, "quantity": 3, "unitPrice": 39.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 119.7, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-08-14 13:00:00', '2026-08-14 13:00:00', 1);
INSERT INTO public.orders VALUES (51, 'DELIVERED', NULL, 73.60, 0.00, 73.60, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 2, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 73.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-08-14 13:00:00', '2026-08-14 13:00:00', 1);
INSERT INTO public.orders VALUES (52, 'DELIVERED', NULL, 78.00, 0.00, 78.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 4, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 78, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-08-14 13:00:00', '2026-08-14 13:00:00', 1);
INSERT INTO public.orders VALUES (53, 'APPROVED', NULL, 39.00, 0.00, 39.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 2, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-08-15 19:00:00', '2026-08-15 19:00:00', 1);
INSERT INTO public.orders VALUES (54, 'DELIVERED', NULL, 130.00, 0.00, 130.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 4, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 130, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-15 13:00:00', '2026-09-15 13:00:00', 1);
INSERT INTO public.orders VALUES (55, 'DELIVERED', NULL, 182.00, 0.00, 182.00, '[{"title": "Verity", "bookId": 3, "quantity": 5, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 182, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-15 13:00:00', '2026-09-15 13:00:00', 1);
INSERT INTO public.orders VALUES (56, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-15 13:00:00', '2026-09-15 13:00:00', 1);
INSERT INTO public.orders VALUES (57, 'DELIVERED', NULL, 109.80, 0.00, 109.80, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 2, "unitPrice": 54.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 109.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-15 13:00:00', '2026-09-15 13:00:00', 1);
INSERT INTO public.orders VALUES (58, 'DELIVERED', NULL, 19.50, 0.00, 19.50, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 1, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 19.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-15 13:00:00', '2026-09-15 13:00:00', 1);
INSERT INTO public.orders VALUES (59, 'REJECTED', 'Cartão final 0000 recusado pela operadora', 65.00, 0.00, 65.00, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 2, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 65, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-15 19:00:00', '2026-09-15 19:00:00', 1);
INSERT INTO public.orders VALUES (60, 'DELIVERED', NULL, 224.50, 0.00, 224.50, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 5, "unitPrice": 44.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 224.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-16 13:00:00', '2026-10-16 13:00:00', 1);
INSERT INTO public.orders VALUES (61, 'DELIVERED', NULL, 79.80, 0.00, 79.80, '[{"title": "A Empregada", "bookId": 6, "quantity": 2, "unitPrice": 39.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 79.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-16 13:00:00', '2026-10-16 13:00:00', 1);
INSERT INTO public.orders VALUES (62, 'DELIVERED', NULL, 110.40, 0.00, 110.40, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 3, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 110.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-16 13:00:00', '2026-10-16 13:00:00', 1);
INSERT INTO public.orders VALUES (63, 'DELIVERED', NULL, 49.90, 0.00, 49.90, '[{"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 1, "unitPrice": 49.9}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 49.9, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-16 13:00:00', '2026-10-16 13:00:00', 1);
INSERT INTO public.orders VALUES (64, 'DELIVERED', NULL, 39.00, 0.00, 39.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 2, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-16 13:00:00', '2026-10-16 13:00:00', 1);
INSERT INTO public.orders VALUES (65, 'EXCHANGED', NULL, 72.80, 0.00, 72.80, '[{"title": "Verity", "bookId": 3, "quantity": 2, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 72.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-15 19:00:00', '2026-10-15 19:00:00', 1);
INSERT INTO public.orders VALUES (66, 'DELIVERED', NULL, 36.40, 0.00, 36.40, '[{"title": "Verity", "bookId": 3, "quantity": 1, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-03 13:00:00', '2026-03-03 13:00:00', 2);
INSERT INTO public.orders VALUES (67, 'DELIVERED', NULL, 35.10, 0.00, 35.10, '[{"title": "A Empregada", "bookId": 6, "quantity": 1, "unitPrice": 35.1}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 35.1, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-03 13:00:00', '2026-05-03 13:00:00', 2);
INSERT INTO public.orders VALUES (68, 'DELIVERED', NULL, 33.80, 0.00, 33.80, '[{"title": "Nunca Minta", "bookId": 5, "quantity": 1, "unitPrice": 33.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 33.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-03 13:00:00', '2026-07-03 13:00:00', 2);
INSERT INTO public.orders VALUES (69, 'DELIVERED', NULL, 71.50, 0.00, 71.50, '[{"title": "Verity", "bookId": 3, "quantity": 1, "unitPrice": 36.4}, {"title": "A Empregada", "bookId": 6, "quantity": 1, "unitPrice": 35.1}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 71.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-03 13:00:00', '2026-09-03 13:00:00', 2);
INSERT INTO public.orders VALUES (70, 'DELIVERED', NULL, 42.77, 0.00, 42.77, '[{"title": "Garota Exemplar", "bookId": 23, "quantity": 1, "unitPrice": 42.77}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 42.77, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-12 18:00:00', '2026-01-12 18:00:00', 2);
INSERT INTO public.orders VALUES (71, 'DELIVERED', NULL, 79.95, 0.00, 79.95, '[{"title": "A Garota no Trem", "bookId": 24, "quantity": 1, "unitPrice": 44.33}, {"title": "Caixa de Pássaros", "bookId": 101, "quantity": 1, "unitPrice": 35.62}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 79.95, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-12 18:00:00', '2026-02-12 18:00:00', 2);
INSERT INTO public.orders VALUES (72, 'DELIVERED', NULL, 44.72, 0.00, 44.72, '[{"title": "A Paciente Silenciosa", "bookId": 27, "quantity": 1, "unitPrice": 44.72}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 44.72, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-12 18:00:00', '2026-03-12 18:00:00', 2);
INSERT INTO public.orders VALUES (73, 'DELIVERED', NULL, 36.66, 0.00, 36.66, '[{"title": "O Silêncio dos Inocentes", "bookId": 22, "quantity": 1, "unitPrice": 36.66}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.66, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-12 18:00:00', '2026-04-12 18:00:00', 2);
INSERT INTO public.orders VALUES (74, 'DELIVERED', NULL, 90.61, 0.00, 90.61, '[{"title": "Os Homens que Não Amavam as Mulheres", "bookId": 26, "quantity": 1, "unitPrice": 52.78}, {"title": "Boneco de Neve", "bookId": 30, "quantity": 1, "unitPrice": 37.83}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 90.61, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-12 18:00:00', '2026-05-12 18:00:00', 2);
INSERT INTO public.orders VALUES (75, 'DELIVERED', NULL, 56.55, 0.00, 56.55, '[{"title": "O Iluminado", "bookId": 96, "quantity": 1, "unitPrice": 56.55}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 56.55, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-12 18:00:00', '2026-06-12 18:00:00', 2);
INSERT INTO public.orders VALUES (76, 'DELIVERED', NULL, 36.40, 0.00, 36.40, '[{"title": "Verity", "bookId": 3, "quantity": 1, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-02 14:00:00', '2026-01-02 14:00:00', 2);
INSERT INTO public.orders VALUES (77, 'DELIVERED', NULL, 39.00, 0.00, 39.00, '[{"title": "Mulher em Queda", "bookId": 12, "quantity": 1, "unitPrice": 39}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-07 14:00:00', '2026-02-07 14:00:00', 2);
INSERT INTO public.orders VALUES (78, 'DELIVERED', NULL, 84.92, 0.00, 84.92, '[{"title": "A Garota no Trem", "bookId": 24, "quantity": 1, "unitPrice": 44.33}, {"title": "O Código Da Vinci", "bookId": 25, "quantity": 1, "unitPrice": 40.59}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 84.92, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-12 14:00:00', '2026-03-12 14:00:00', 2);
INSERT INTO public.orders VALUES (79, 'DELIVERED', NULL, 44.72, 0.00, 44.72, '[{"title": "A Paciente Silenciosa", "bookId": 27, "quantity": 1, "unitPrice": 44.72}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 44.72, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-17 14:00:00', '2026-04-17 14:00:00', 2);
INSERT INTO public.orders VALUES (80, 'DELIVERED', NULL, 56.55, 0.00, 56.55, '[{"title": "O Iluminado", "bookId": 96, "quantity": 1, "unitPrice": 56.55}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 56.55, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-22 14:00:00', '2026-05-22 14:00:00', 2);
INSERT INTO public.orders VALUES (81, 'DELIVERED', NULL, 71.13, 0.00, 71.13, '[{"title": "Frankenstein", "bookId": 99, "quantity": 1, "unitPrice": 33.41}, {"title": "O Exorcista", "bookId": 100, "quantity": 1, "unitPrice": 37.72}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 71.13, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-27 14:00:00', '2026-06-27 14:00:00', 2);
INSERT INTO public.orders VALUES (82, 'DELIVERED', NULL, 36.40, 0.00, 36.40, '[{"title": "Verity", "bookId": 3, "quantity": 1, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-06 14:00:00', '2026-07-06 14:00:00', 2);
INSERT INTO public.orders VALUES (83, 'DELIVERED', NULL, 39.00, 0.00, 39.00, '[{"title": "Mulher em Queda", "bookId": 12, "quantity": 1, "unitPrice": 39}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-08-11 14:00:00', '2026-08-11 14:00:00', 2);
INSERT INTO public.orders VALUES (111, 'DELIVERED', NULL, 28.60, 0.00, 28.60, '[{"title": "A Cabeça do Santo", "bookId": 4, "quantity": 1, "unitPrice": 28.6}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 28.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-12 13:00:00', '2026-05-12 13:00:00', 5);
INSERT INTO public.orders VALUES (84, 'DELIVERED', NULL, 84.92, 0.00, 84.92, '[{"title": "A Garota no Trem", "bookId": 24, "quantity": 1, "unitPrice": 44.33}, {"title": "O Código Da Vinci", "bookId": 25, "quantity": 1, "unitPrice": 40.59}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 84.92, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-16 14:00:00', '2026-09-16 14:00:00', 2);
INSERT INTO public.orders VALUES (85, 'DELIVERED', NULL, 44.72, 0.00, 44.72, '[{"title": "A Paciente Silenciosa", "bookId": 27, "quantity": 1, "unitPrice": 44.72}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 44.72, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-21 14:00:00', '2026-10-21 14:00:00', 2);
INSERT INTO public.orders VALUES (86, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-06 13:00:00', '2026-03-06 13:00:00', 3);
INSERT INTO public.orders VALUES (87, 'DELIVERED', NULL, 44.20, 0.00, 44.20, '[{"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 1, "unitPrice": 44.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 44.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-06 13:00:00', '2026-05-06 13:00:00', 3);
INSERT INTO public.orders VALUES (88, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-06 13:00:00', '2026-07-06 13:00:00', 3);
INSERT INTO public.orders VALUES (89, 'DELIVERED', NULL, 38.87, 0.00, 38.87, '[{"title": "Pai Rico, Pai Pobre", "bookId": 31, "quantity": 1, "unitPrice": 38.87}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 38.87, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-13 18:00:00', '2026-01-13 18:00:00', 3);
INSERT INTO public.orders VALUES (90, 'DELIVERED', NULL, 56.17, 0.00, 56.17, '[{"title": "O Homem Mais Rico da Babilônia", "bookId": 32, "quantity": 1, "unitPrice": 34.32}, {"title": "Me Poupe!", "bookId": 35, "quantity": 1, "unitPrice": 21.85}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 56.17, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-13 18:00:00', '2026-02-13 18:00:00', 3);
INSERT INTO public.orders VALUES (91, 'DELIVERED', NULL, 29.77, 0.00, 29.77, '[{"title": "Do Mil ao Milhão", "bookId": 36, "quantity": 1, "unitPrice": 29.77}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 29.77, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-13 18:00:00', '2026-03-13 18:00:00', 3);
INSERT INTO public.orders VALUES (92, 'DELIVERED', NULL, 43.94, 0.00, 43.94, '[{"title": "Hábitos Atômicos", "bookId": 41, "quantity": 1, "unitPrice": 43.94}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 43.94, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-13 18:00:00', '2026-04-13 18:00:00', 3);
INSERT INTO public.orders VALUES (93, 'DELIVERED', NULL, 78.96, 0.00, 78.96, '[{"title": "Os Segredos da Mente Milionária", "bookId": 33, "quantity": 1, "unitPrice": 34.45}, {"title": "O Poder do Hábito", "bookId": 40, "quantity": 1, "unitPrice": 44.51}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 78.96, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-13 18:00:00', '2026-05-13 18:00:00', 3);
INSERT INTO public.orders VALUES (94, 'DELIVERED', NULL, 39.26, 0.00, 39.26, '[{"title": "A Marca da Vitória", "bookId": 84, "quantity": 1, "unitPrice": 39.26}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39.26, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-13 18:00:00', '2026-06-13 18:00:00', 3);
INSERT INTO public.orders VALUES (95, 'DELIVERED', NULL, 49.40, 0.00, 49.40, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 1, "unitPrice": 49.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 49.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-03 14:00:00', '2026-01-03 14:00:00', 3);
INSERT INTO public.orders VALUES (96, 'DELIVERED', NULL, 34.32, 0.00, 34.32, '[{"title": "O Homem Mais Rico da Babilônia", "bookId": 32, "quantity": 1, "unitPrice": 34.32}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 34.32, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-02-08 14:00:00', '2026-02-08 14:00:00', 3);
INSERT INTO public.orders VALUES (97, 'DELIVERED', NULL, 51.62, 0.00, 51.62, '[{"title": "Me Poupe!", "bookId": 35, "quantity": 1, "unitPrice": 21.85}, {"title": "Do Mil ao Milhão", "bookId": 36, "quantity": 1, "unitPrice": 29.77}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 51.62, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-13 14:00:00', '2026-03-13 14:00:00', 3);
INSERT INTO public.orders VALUES (98, 'DELIVERED', NULL, 44.51, 0.00, 44.51, '[{"title": "O Poder do Hábito", "bookId": 40, "quantity": 1, "unitPrice": 44.51}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 44.51, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-04-18 14:00:00', '2026-04-18 14:00:00', 3);
INSERT INTO public.orders VALUES (99, 'DELIVERED', NULL, 29.25, 0.00, 29.25, '[{"title": "O Poder do Agora", "bookId": 43, "quantity": 1, "unitPrice": 29.25}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 29.25, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-23 14:00:00', '2026-05-23 14:00:00', 3);
INSERT INTO public.orders VALUES (100, 'DELIVERED', NULL, 85.67, 0.00, 85.67, '[{"title": "Essencialismo", "bookId": 46, "quantity": 1, "unitPrice": 37.57}, {"title": "Steve Jobs", "bookId": 77, "quantity": 1, "unitPrice": 48.1}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 85.67, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-06-02 14:00:00', '2026-06-02 14:00:00', 3);
INSERT INTO public.orders VALUES (101, 'DELIVERED', NULL, 38.22, 0.00, 38.22, '[{"title": "Eu Sou Malala", "bookId": 79, "quantity": 1, "unitPrice": 38.22}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 38.22, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-07 14:00:00', '2026-07-07 14:00:00', 3);
INSERT INTO public.orders VALUES (102, 'DELIVERED', NULL, 60.32, 0.00, 60.32, '[{"title": "Elon Musk", "bookId": 82, "quantity": 1, "unitPrice": 60.32}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 60.32, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-08-12 14:00:00', '2026-08-12 14:00:00', 3);
INSERT INTO public.orders VALUES (103, 'DELIVERED', NULL, 93.60, 0.00, 93.60, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 1, "unitPrice": 49.4}, {"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 1, "unitPrice": 44.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 93.6, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-17 14:00:00', '2026-09-17 14:00:00', 3);
INSERT INTO public.orders VALUES (104, 'DELIVERED', NULL, 34.32, 0.00, 34.32, '[{"title": "O Homem Mais Rico da Babilônia", "bookId": 32, "quantity": 1, "unitPrice": 34.32}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 34.32, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-10-22 14:00:00', '2026-10-22 14:00:00', 3);
INSERT INTO public.orders VALUES (105, 'DELIVERED', NULL, 21.85, 0.00, 21.85, '[{"title": "Me Poupe!", "bookId": 35, "quantity": 1, "unitPrice": 21.85}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 21.85, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-01-27 14:00:00', '2026-01-27 14:00:00', 3);
INSERT INTO public.orders VALUES (106, 'DELIVERED', NULL, 19.50, 0.00, 19.50, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 1, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 19.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-09 13:00:00', '2026-03-09 13:00:00', 4);
INSERT INTO public.orders VALUES (107, 'DELIVERED', NULL, 32.50, 0.00, 32.50, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 1, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 32.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-09 13:00:00', '2026-05-09 13:00:00', 4);
INSERT INTO public.orders VALUES (108, 'DELIVERED', NULL, 23.40, 0.00, 23.40, '[{"title": "To Kill a Mockingbird", "bookId": 2, "quantity": 1, "unitPrice": 23.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 23.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-09 13:00:00', '2026-07-09 13:00:00', 4);
INSERT INTO public.orders VALUES (109, 'DELIVERED', NULL, 52.00, 0.00, 52.00, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 1, "unitPrice": 19.5}, {"title": "The Great Gatsby", "bookId": 1, "quantity": 1, "unitPrice": 32.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 52, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-09 13:00:00', '2026-09-09 13:00:00', 4);
INSERT INTO public.orders VALUES (110, 'DELIVERED', NULL, 31.20, 0.00, 31.20, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 1, "unitPrice": 31.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 31.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-12 13:00:00', '2026-03-12 13:00:00', 5);
INSERT INTO public.orders VALUES (112, 'DELIVERED', NULL, 63.70, 0.00, 63.70, '[{"title": "The Great Gatsby", "bookId": 1, "quantity": 1, "unitPrice": 32.5}, {"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 1, "unitPrice": 31.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 63.7, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-12 13:00:00', '2026-07-12 13:00:00', 5);
INSERT INTO public.orders VALUES (113, 'DELIVERED', NULL, 36.40, 0.00, 36.40, '[{"title": "Verity", "bookId": 3, "quantity": 1, "unitPrice": 36.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-15 13:00:00', '2026-03-15 13:00:00', 6);
INSERT INTO public.orders VALUES (114, 'DELIVERED', NULL, 39.00, 0.00, 39.00, '[{"title": "Mulher em Queda", "bookId": 12, "quantity": 1, "unitPrice": 39}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 39, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-15 13:00:00', '2026-05-15 13:00:00', 6);
INSERT INTO public.orders VALUES (115, 'DELIVERED', NULL, 75.40, 0.00, 75.40, '[{"title": "Verity", "bookId": 3, "quantity": 1, "unitPrice": 36.4}, {"title": "Mulher em Queda", "bookId": 12, "quantity": 1, "unitPrice": 39}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 75.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-15 13:00:00', '2026-07-15 13:00:00', 6);
INSERT INTO public.orders VALUES (116, 'DELIVERED', NULL, 49.40, 0.00, 49.40, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 1, "unitPrice": 49.4}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 49.4, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-18 13:00:00', '2026-03-18 13:00:00', 7);
INSERT INTO public.orders VALUES (117, 'DELIVERED', NULL, 44.20, 0.00, 44.20, '[{"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 1, "unitPrice": 44.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 44.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-18 13:00:00', '2026-05-18 13:00:00', 7);
INSERT INTO public.orders VALUES (118, 'DELIVERED', NULL, 86.20, 0.00, 86.20, '[{"title": "Mulheres que Correm com os Lobos", "bookId": 9, "quantity": 1, "unitPrice": 49.4}, {"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 86.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-18 13:00:00', '2026-07-18 13:00:00', 7);
INSERT INTO public.orders VALUES (119, 'DELIVERED', NULL, 35.10, 0.00, 35.10, '[{"title": "A Empregada", "bookId": 6, "quantity": 1, "unitPrice": 35.1}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 35.1, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-21 13:00:00', '2026-03-21 13:00:00', 8);
INSERT INTO public.orders VALUES (120, 'DELIVERED', NULL, 33.80, 0.00, 33.80, '[{"title": "Nunca Minta", "bookId": 5, "quantity": 1, "unitPrice": 33.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 33.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-21 13:00:00', '2026-05-21 13:00:00', 8);
INSERT INTO public.orders VALUES (121, 'DELIVERED', NULL, 31.20, 0.00, 31.20, '[{"title": "A Biblioteca da Meia-Noite", "bookId": 8, "quantity": 1, "unitPrice": 31.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 31.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-21 13:00:00', '2026-07-21 13:00:00', 8);
INSERT INTO public.orders VALUES (122, 'DELIVERED', NULL, 68.90, 0.00, 68.90, '[{"title": "A Empregada", "bookId": 6, "quantity": 1, "unitPrice": 35.1}, {"title": "Nunca Minta", "bookId": 5, "quantity": 1, "unitPrice": 33.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 68.9, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-21 13:00:00', '2026-09-21 13:00:00', 8);
INSERT INTO public.orders VALUES (123, 'DELIVERED', NULL, 36.80, 0.00, 36.80, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 36.8, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-03-24 13:00:00', '2026-03-24 13:00:00', 9);
INSERT INTO public.orders VALUES (124, 'DELIVERED', NULL, 19.50, 0.00, 19.50, '[{"title": "O Pequeno Príncipe", "bookId": 11, "quantity": 1, "unitPrice": 19.5}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 19.5, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-05-24 13:00:00', '2026-05-24 13:00:00', 9);
INSERT INTO public.orders VALUES (125, 'DELIVERED', NULL, 44.20, 0.00, 44.20, '[{"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 1, "unitPrice": 44.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 44.2, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-07-24 13:00:00', '2026-07-24 13:00:00', 9);
INSERT INTO public.orders VALUES (126, 'DELIVERED', NULL, 81.00, 0.00, 81.00, '[{"title": "A Psicologia Financeira", "bookId": 7, "quantity": 1, "unitPrice": 36.8}, {"title": "As 48 Leis do Poder", "bookId": 10, "quantity": 1, "unitPrice": 44.2}]', '{"city": "São Paulo", "state": "SP", "number": "123", "street": "das Flores", "country": "Brasil", "zipCode": "01001000", "streetType": "Rua", "neighborhood": "Centro", "residenceType": "Casa", "identifierName": "Casa"}', '[{"brand": "Visa", "amount": 81, "method": "CREDIT_CARD", "lastFourDigits": "1111"}]', NULL, '2026-09-24 13:00:00', '2026-09-24 13:00:00', 9);


ALTER TABLE public.orders ENABLE TRIGGER ALL;

--
-- Data for Name: exchange_requests; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.exchange_requests DISABLE TRIGGER ALL;



ALTER TABLE public.exchange_requests ENABLE TRIGGER ALL;

--
-- Data for Name: phones; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.phones DISABLE TRIGGER ALL;



ALTER TABLE public.phones ENABLE TRIGGER ALL;

--
-- Data for Name: settings; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.settings DISABLE TRIGGER ALL;



ALTER TABLE public.settings ENABLE TRIGGER ALL;

--
-- Data for Name: stock; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.stock DISABLE TRIGGER ALL;

INSERT INTO public.stock VALUES (13, 'Cem Anos de Solidão', 'Ficção', 30, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (14, 'O Alquimista', 'Ficção', 14, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (15, 'Ensaio sobre a Cegueira', 'Ficção', 21, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (16, 'A Hora da Estrela', 'Ficção', 40, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (17, 'Torto Arado', 'Ficção', 12, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (18, 'O Caçador de Pipas', 'Ficção', 19, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (19, 'A Menina que Roubava Livros', 'Ficção', 26, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (20, 'A Vida Invisível de Eurídice Gusmão', 'Ficção', 17, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (21, 'Tudo é Rio', 'Ficção', 17, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (22, 'O Silêncio dos Inocentes', 'Suspense', 24, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (23, 'Garota Exemplar', 'Suspense', 8, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (24, 'A Garota no Trem', 'Suspense', 26, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (25, 'O Código Da Vinci', 'Suspense', 22, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (26, 'Os Homens que Não Amavam as Mulheres', 'Suspense', 29, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (27, 'A Paciente Silenciosa', 'Suspense', 13, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (28, 'E Não Sobrou Nenhum', 'Suspense', 26, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (29, 'Assassinato no Expresso do Oriente', 'Suspense', 27, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (30, 'Boneco de Neve', 'Suspense', 11, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (31, 'Pai Rico, Pai Pobre', 'Finanças', 18, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (32, 'O Homem Mais Rico da Babilônia', 'Finanças', 35, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (33, 'Os Segredos da Mente Milionária', 'Finanças', 9, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (34, 'O Investidor Inteligente', 'Finanças', 16, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (35, 'Me Poupe!', 'Finanças', 23, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (36, 'Do Mil ao Milhão', 'Finanças', 35, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (37, 'A Lógica do Cisne Negro', 'Finanças', 14, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (38, 'Casais Inteligentes Enriquecem Juntos', 'Finanças', 21, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (39, 'O Jeito Warren Buffett de Investir', 'Finanças', 28, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (40, 'O Poder do Hábito', 'Autoajuda', 21, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (41, 'Hábitos Atômicos', 'Autoajuda', 19, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (42, 'Mindset', 'Autoajuda', 26, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (43, 'O Poder do Agora', 'Autoajuda', 10, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (44, 'Como Fazer Amigos e Influenciar Pessoas', 'Autoajuda', 30, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (45, 'A Coragem de Ser Imperfeito', 'Autoajuda', 24, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (46, 'Essencialismo', 'Autoajuda', 8, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (47, 'A Sutil Arte de Ligar o F*da-se', 'Autoajuda', 15, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (48, 'Inteligência Emocional', 'Autoajuda', 30, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (49, 'Dom Casmurro', 'Clássico', 29, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (50, 'Memórias Póstumas de Brás Cubas', 'Clássico', 13, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (51, '1984', 'Clássico', 20, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (52, 'Orgulho e Preconceito', 'Clássico', 39, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (53, 'A Revolução dos Bichos', 'Clássico', 11, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (54, 'Grande Sertão: Veredas', 'Clássico', 18, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (55, 'Crime e Castigo', 'Clássico', 25, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (56, 'Dom Quixote', 'Clássico', 16, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (57, 'O Cortiço', 'Clássico', 16, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (58, 'Vidas Secas', 'Clássico', 23, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (59, 'Como Eu Era Antes de Você', 'Romance', 30, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (60, 'A Culpa é das Estrelas', 'Romance', 25, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (61, 'Diário de uma Paixão', 'Romance', 21, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (62, 'Os Sete Maridos de Evelyn Hugo', 'Romance', 28, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (63, 'Para Todos os Garotos que Já Amei', 'Romance', 12, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (64, 'Teto para Dois', 'Romance', 25, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (65, 'Amor & Gelato', 'Romance', 26, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (66, 'Eleanor & Park', 'Romance', 10, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (67, 'Me Chame pelo Seu Nome', 'Romance', 17, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (68, 'O Hobbit', 'Fantasia', 34, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (69, 'A Sociedade do Anel', 'Fantasia', 8, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (70, 'Harry Potter e a Pedra Filosofal', 'Fantasia', 15, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (71, 'O Nome do Vento', 'Fantasia', 22, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (72, 'A Guerra dos Tronos', 'Fantasia', 34, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (73, 'Duna', 'Fantasia', 13, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (74, 'As Crônicas de Nárnia', 'Fantasia', 20, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (75, 'Percy Jackson e o Ladrão de Raios', 'Fantasia', 27, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (76, 'Mistborn: O Império Final', 'Fantasia', 20, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (77, 'Steve Jobs', 'Biografia', 18, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (78, 'Einstein: Sua Vida, Seu Universo', 'Biografia', 25, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (79, 'Eu Sou Malala', 'Biografia', 9, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (80, 'O Diário de Anne Frank', 'Biografia', 29, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (81, 'Minha História', 'Biografia', 23, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (82, 'Elon Musk', 'Biografia', 30, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (83, 'Agassi: Autobiografia', 'Biografia', 14, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (84, 'A Marca da Vitória', 'Biografia', 29, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (85, 'Chatô: O Rei do Brasil', 'Biografia', 28, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (86, 'O Menino Maluquinho', 'Infantil', 12, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (87, 'Reinações de Narizinho', 'Infantil', 19, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (88, 'Alice no País das Maravilhas', 'Infantil', 38, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (89, 'Matilda', 'Infantil', 10, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (90, 'A Fantástica Fábrica de Chocolate', 'Infantil', 17, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (91, 'Diário de um Banana', 'Infantil', 24, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (92, 'Extraordinário', 'Infantil', 15, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (93, 'Bisa Bia, Bisa Bel', 'Infantil', 15, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (94, 'A Bolsa Amarela', 'Infantil', 22, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (95, 'It: A Coisa', 'Terror', 29, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (96, 'O Iluminado', 'Terror', 24, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (97, 'Cemitério Maldito', 'Terror', 20, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (98, 'Drácula', 'Terror', 27, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (99, 'Frankenstein', 'Terror', 11, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (100, 'O Exorcista', 'Terror', 24, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (101, 'Caixa de Pássaros', 'Terror', 25, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (102, 'A Assombração da Casa da Colina', 'Terror', 9, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (103, 'O Bebê de Rosemary', 'Terror', 16, '2026-12-02 00:36:34.227635');
INSERT INTO public.stock VALUES (1, 'The Great Gatsby', 'Ficção', 10, '2026-12-02 00:36:35.313868');
INSERT INTO public.stock VALUES (2, 'To Kill a Mockingbird', 'Ficção', 10, '2026-12-02 00:36:35.315618');
INSERT INTO public.stock VALUES (3, 'Verity', 'Suspense', 15, '2026-12-02 00:36:35.318824');
INSERT INTO public.stock VALUES (4, 'A Cabeça do Santo', 'Ficção', 22, '2026-12-02 00:36:35.321198');
INSERT INTO public.stock VALUES (5, 'Nunca Minta', 'Suspense', 18, '2026-12-02 00:36:35.323301');
INSERT INTO public.stock VALUES (6, 'A Empregada', 'Suspense', 12, '2026-12-02 00:36:35.324621');
INSERT INTO public.stock VALUES (7, 'A Psicologia Financeira', 'Finanças', 9, '2026-12-02 00:36:35.32587');
INSERT INTO public.stock VALUES (8, 'A Biblioteca da Meia-Noite', 'Ficção', 14, '2026-12-02 00:36:35.327173');
INSERT INTO public.stock VALUES (9, 'Mulheres que Correm com os Lobos', 'Autoajuda', 7, '2026-12-02 00:36:35.328409');
INSERT INTO public.stock VALUES (10, 'As 48 Leis do Poder', 'Autoajuda', 11, '2026-12-02 00:36:35.329756');
INSERT INTO public.stock VALUES (11, 'O Pequeno Príncipe', 'Clássico', 30, '2026-12-02 00:36:35.330951');
INSERT INTO public.stock VALUES (12, 'Mulher em Queda', 'Suspense', 25, '2026-12-02 00:36:35.33212');


ALTER TABLE public.stock ENABLE TRIGGER ALL;

--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.suppliers DISABLE TRIGGER ALL;

INSERT INTO public.suppliers VALUES (1, 'Distribuidora ABC', 'contato@abc.com');
INSERT INTO public.suppliers VALUES (2, 'Editora Fornecedora XYZ', 'vendas@xyz.com');


ALTER TABLE public.suppliers ENABLE TRIGGER ALL;

--
-- Data for Name: stock_entries; Type: TABLE DATA; Schema: public; Owner: -
--

ALTER TABLE public.stock_entries DISABLE TRIGGER ALL;

INSERT INTO public.stock_entries VALUES (1, 1, 10, 25.00, '2024-01-15', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (2, 2, 5, 18.00, '2024-02-01', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (3, 3, 15, 28.00, '2026-02-10', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (4, 4, 22, 22.00, '2026-01-20', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (5, 5, 18, 26.00, '2026-03-05', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (6, 6, 12, 27.00, '2026-02-18', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (7, 7, 9, 32.00, '2026-01-15', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (8, 8, 14, 24.00, '2026-03-01', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (9, 9, 7, 38.00, '2026-01-10', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (10, 10, 11, 34.00, '2026-02-25', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (11, 11, 30, 15.00, '2026-01-05', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (12, 12, 25, 30.00, '2026-03-10', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (13, 13, 30, 38.90, '2026-04-14', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (14, 14, 14, 20.30, '2026-05-15', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (15, 15, 21, 26.00, '2026-06-16', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (16, 16, 28, 18.50, '2026-07-17', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (17, 16, 12, 20.00, '2026-07-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (18, 17, 12, 27.10, '2026-08-18', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (19, 18, 19, 32.70, '2026-09-19', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (20, 19, 26, 38.70, '2026-10-20', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (21, 20, 10, 28.70, '2026-01-21', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (22, 20, 7, 31.00, '2026-01-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (23, 21, 17, 20.40, '2026-02-22', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (24, 22, 24, 28.20, '2026-03-23', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (25, 23, 8, 32.90, '2026-04-24', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (26, 24, 15, 31.60, '2026-05-25', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (27, 24, 11, 34.10, '2026-05-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (28, 25, 22, 35.30, '2026-06-26', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (29, 26, 29, 40.60, '2026-07-27', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (30, 27, 13, 34.40, '2026-08-01', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (31, 28, 20, 21.60, '2026-09-02', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (32, 28, 6, 23.30, '2026-09-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (33, 29, 27, 23.70, '2026-10-03', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (34, 30, 11, 32.90, '2026-01-04', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (35, 31, 18, 29.90, '2026-02-05', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (36, 32, 25, 24.40, '2026-03-06', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (37, 32, 10, 26.40, '2026-03-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (38, 33, 9, 26.50, '2026-04-07', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (39, 34, 16, 46.60, '2026-05-08', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (40, 35, 23, 19.00, '2026-06-09', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (41, 36, 30, 21.20, '2026-07-10', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (42, 36, 5, 22.90, '2026-07-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (43, 37, 14, 33.20, '2026-08-11', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (44, 38, 21, 23.50, '2026-09-12', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (45, 39, 28, 29.50, '2026-10-13', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (46, 40, 12, 35.80, '2026-01-14', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (47, 40, 9, 38.70, '2026-01-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (48, 41, 19, 33.80, '2026-02-15', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (49, 42, 26, 24.50, '2026-03-16', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (50, 43, 10, 22.50, '2026-04-17', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (51, 44, 17, 25.20, '2026-05-18', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (52, 44, 13, 27.20, '2026-05-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (53, 45, 24, 24.80, '2026-06-19', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (54, 46, 8, 28.90, '2026-07-20', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (55, 47, 15, 28.50, '2026-08-21', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (56, 48, 22, 36.40, '2026-09-22', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (57, 48, 8, 39.30, '2026-09-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (58, 49, 29, 22.20, '2026-10-23', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (59, 50, 13, 24.70, '2026-01-24', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (60, 51, 20, 31.60, '2026-02-25', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (61, 52, 27, 33.50, '2026-03-26', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (62, 52, 12, 36.20, '2026-03-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (63, 53, 11, 24.10, '2026-04-27', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (64, 54, 18, 41.90, '2026-05-01', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (65, 55, 25, 43.70, '2026-06-02', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (66, 56, 9, 60.00, '2026-07-03', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (67, 56, 7, 64.80, '2026-07-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (68, 57, 16, 24.40, '2026-08-04', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (69, 58, 23, 22.00, '2026-09-05', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (70, 59, 30, 29.30, '2026-10-06', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (71, 60, 14, 29.50, '2026-01-07', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (72, 60, 11, 31.90, '2026-01-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (73, 61, 21, 29.10, '2026-02-08', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (74, 62, 28, 35.40, '2026-03-09', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (75, 63, 12, 24.80, '2026-04-10', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (76, 64, 19, 27.60, '2026-05-11', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (77, 64, 6, 29.80, '2026-05-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (78, 65, 26, 27.80, '2026-06-12', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (79, 66, 10, 29.60, '2026-07-13', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (80, 67, 17, 29.50, '2026-08-14', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (81, 68, 24, 32.90, '2026-09-15', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (82, 68, 10, 35.50, '2026-09-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (83, 69, 8, 44.00, '2026-10-16', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (84, 70, 15, 22.60, '2026-01-17', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (85, 71, 22, 39.70, '2026-02-18', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (86, 72, 29, 38.70, '2026-03-19', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (87, 72, 5, 41.80, '2026-03-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (88, 73, 13, 43.70, '2026-04-20', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (89, 74, 20, 48.10, '2026-05-21', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (90, 75, 27, 35.50, '2026-06-22', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (91, 76, 11, 45.30, '2026-07-23', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (92, 76, 9, 48.90, '2026-07-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (93, 77, 18, 37.00, '2026-08-24', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (94, 78, 25, 40.70, '2026-09-25', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (95, 79, 9, 29.40, '2026-10-26', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (96, 80, 16, 30.60, '2026-01-27', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (97, 80, 13, 33.00, '2026-01-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (98, 81, 23, 36.60, '2026-02-01', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (99, 82, 30, 46.40, '2026-03-02', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (100, 83, 14, 38.30, '2026-04-03', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (101, 84, 21, 28.00, '2026-05-04', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (102, 84, 8, 30.20, '2026-05-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (103, 85, 28, 42.90, '2026-06-05', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (104, 86, 12, 19.50, '2026-07-06', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (105, 87, 19, 26.10, '2026-08-07', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (106, 88, 26, 25.70, '2026-09-08', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (107, 88, 12, 27.80, '2026-09-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (108, 89, 10, 29.70, '2026-10-09', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (109, 90, 17, 29.30, '2026-01-10', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (110, 91, 24, 21.00, '2026-02-11', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (111, 92, 8, 26.30, '2026-03-12', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (112, 92, 7, 28.40, '2026-03-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (113, 93, 15, 18.80, '2026-04-13', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (114, 94, 22, 21.90, '2026-05-14', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (115, 95, 29, 60.00, '2026-06-15', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (116, 96, 13, 40.30, '2026-07-16', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (117, 96, 11, 43.50, '2026-07-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (118, 97, 20, 38.00, '2026-08-17', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (119, 98, 27, 35.00, '2026-09-18', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (120, 99, 11, 25.70, '2026-10-19', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (121, 100, 18, 30.40, '2026-01-20', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (122, 100, 6, 32.80, '2026-01-28', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (123, 101, 25, 27.40, '2026-02-21', '2026-12-02 00:36:34.227635+00', 2);
INSERT INTO public.stock_entries VALUES (124, 102, 9, 27.90, '2026-03-22', '2026-12-02 00:36:34.227635+00', 1);
INSERT INTO public.stock_entries VALUES (125, 103, 16, 31.00, '2026-04-23', '2026-12-02 00:36:34.227635+00', 2);


ALTER TABLE public.stock_entries ENABLE TRIGGER ALL;

--
-- Name: addresses_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.addresses_id_seq', 1, false);


--
-- Name: authors_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.authors_id_seq', 92, true);


--
-- Name: book_status_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.book_status_categories_id_seq', 9, true);


--
-- Name: book_status_changes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.book_status_changes_id_seq', 1, false);


--
-- Name: cart_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.cart_items_id_seq', 1, false);


--
-- Name: categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.categories_id_seq', 10, true);


--
-- Name: chat_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.chat_messages_id_seq', 40, true);


--
-- Name: chatbot_training_runs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.chatbot_training_runs_id_seq', 6, true);


--
-- Name: coupons_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.coupons_id_seq', 3, true);


--
-- Name: credit_cards_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.credit_cards_id_seq', 1, false);


--
-- Name: customers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.customers_id_seq', 9, true);


--
-- Name: exchange_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.exchange_requests_id_seq', 1, false);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 1, false);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 126, true);


--
-- Name: phones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.phones_id_seq', 1, false);


--
-- Name: pricing_groups_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.pricing_groups_id_seq', 2, true);


--
-- Name: publishers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.publishers_id_seq', 35, true);


--
-- Name: stock_entries_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stock_entries_id_seq', 125, true);


--
-- Name: suppliers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.suppliers_id_seq', 2, true);


--
-- Name: transaction_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.transaction_logs_id_seq', 1, false);


--
-- PostgreSQL database dump complete
--

\unrestrict bdJgiSYebewTlgA1sxtc3Q47eIwxykpkxisep8KEF6CWF9GueKKKfFtV8SFEyNk

