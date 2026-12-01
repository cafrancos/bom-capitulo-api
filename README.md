# Bom Capítulo — API (back-end)

E-commerce de livros desenvolvido para a disciplina de Laboratório de Engenharia de Software (Fatec).
Este repositório contém a API REST. A interface web fica no repositório
[bom-capitulo-frontend](https://github.com/cafrancos/bom-capitulo-frontend).

Funcionalidades principais: cadastro de clientes, endereços, telefones e cartões; catálogo e cadastro de livros
com precificação por grupo; carrinho com bloqueio de estoque; compra com vários cartões e cupons; status do pedido;
troca com geração de cupom; análise de vendas por categoria; chatbot de recomendação com IA generativa
(Google Gemma com ajuste fino).

## Tecnologias e versões

| Ferramenta | Versão usada | Uso |
|---|---|---|
| Node.js | 24.15 | execução da API |
| npm | 11.12 | dependências e scripts |
| NestJS | 12 | framework da API |
| TypeScript | 6.0 | linguagem |
| TypeORM | 1.1 | mapeamento objeto-relacional |
| PostgreSQL | 17 | banco de dados |
| Jest | 30 | testes unitários e e2e |
| Ollama | 0.40 | execução local do modelo de IA (Google Gemma 3 1B) |
| Python + Kaggle CLI | 3.15 / 2.2 | ajuste fino do modelo no Kaggle (opcional) |

## 1. Pré-requisitos

1. Instale o [Node.js 24](https://nodejs.org) (inclui o npm).
2. Instale o [PostgreSQL 17](https://www.postgresql.org/download/) e anote a senha do usuário `postgres`.
3. Instale o [Ollama](https://ollama.com/download) e baixe o modelo base do chatbot:
   ```bash
   ollama pull gemma3:1b
   ```
4. (Opcional, só para treinar um modelo novo) Instale o Python 3 e a Kaggle CLI, e faça login:
   ```bash
   pip install kaggle
   kaggle auth login
   ```

## 2. Configuração

```bash
git clone https://github.com/cafrancos/bom-capitulo-api.git
cd bom-capitulo-api
npm install
cp .env.example .env      # no Windows (PowerShell): copy .env.example .env
```

Edite o `.env` e preencha pelo menos `DB_PASS` (senha do PostgreSQL) e `AUTH_SECRET`.
Todas as variáveis estão descritas no próprio [.env.example](.env.example). O `.env` não vai para o repositório.

## 3. Banco de dados

Crie o banco vazio:

```bash
psql -U postgres -c "CREATE DATABASE bomcapitulo_db"
```

Escolha **uma** das opções para criar e popular as tabelas.

**Opção A — scripts da entrega (dados usados na apresentação).** Recria exatamente a base da apresentação:
livros, clientes, cupons, pedidos de nov/2025 a nov/2026 (inclusive o período do gráfico, 10/11/2025 a
15/03/2026), trocas, mensagens do chat e histórico de treinamentos.

```bash
psql -U postgres -d bomcapitulo_db -f database/01-criacao.sql
psql -U postgres -d bomcapitulo_db -f database/02-carga.sql
```

**Opção B — banco gerado pela aplicação.** A API cria as tabelas ao iniciar (TypeORM `synchronize`) e cadastra
os domínios, os 103 livros e os cupons promocionais. Depois, rode as massas de dados:

```bash
npm run start:dev          # aguarde "Nest application successfully started" e pare com Ctrl+C
npm run seed:livros        # livros, autores, editoras, grupos de precificação e entradas de estoque (RNF0013)
npm run seed:vendas        # vendas de nov/2025 a out/2026 para o gráfico de análise (RF0055)
npm run seed:chatbot       # clientes com históricos distintos e avaliações do chat (RNF0044)
```

Para gerar de novo os scripts da opção A a partir do banco atual: `npm run db:exportar`.

## 4. Executar

```bash
npm run start:dev
```

A API sobe em `http://localhost:3000`. Depois, suba o front-end (veja o README do outro repositório) e acesse
`http://localhost:5173`.

### Contas para teste

| Perfil | Login | Senha |
|---|---|---|
| Administrador | `admin` | `Admin@123` (definidos em `ADMIN_USER` / `ADMIN_PASSWORD`) |
| Cliente Ana (compra Suspense e Terror) | código de cliente `1031` | `Senha@123` |
| Cliente Bruno (compra Finanças e Autoajuda) | código de cliente `1032` | `Senha@123` |

Os códigos 1031 e 1032 valem para a base da opção A. Na opção B, o `seed:chatbot` mostra os códigos gerados.

### Cupom de troca para um cliente novo

O roteiro da entrega usa um cliente recém-cadastrado que precisa de um cupom de troca na primeira compra.
Depois de cadastrar o cliente pelo site, gere o cupom com:

```bash
npm run cupom:troca -- <código ou e-mail do cliente> <valor>
# exemplo: npm run cupom:troca -- maria@email.com 50
```

O cupom é gravado com o mesmo tipo dos cupons gerados por uma troca aprovada (`EXCHANGE`) e aparece na tela de
pagamento do cliente.

## 5. Chatbot de recomendação (RNF0044)

- **Modelo:** Google Gemma 3 1B, executado localmente pelo Ollama. Perguntas sobre o catálogo usam o modelo base;
  recomendações usam o modelo ajustado com as vendas e o feedback.
- **Modelo ajustado:** sem nenhum modelo ajustado instalado, o chat usa o modelo base. Para usar o modelo treinado
  da apresentação, copie a pasta `chatbot-models/treinamento-6` (entregue junto com os artefatos; não vai para
  o Git por ter cerca de 800 MB) e importe:
  ```bash
  cd chatbot-models/treinamento-6
  ollama create bom-capitulo-chatbot-6 -f Modelfile
  ```
- **Treino:** o painel do administrador (aba Chatbot IA) mostra os treinamentos e permite disparar um novo. A API
  também dispara um treino automático quando há 20 vendas ou avaliações novas (configuração
  `chatbotRetrainMinNewData`). O treino roda no Kaggle e exige `KAGGLE_USERNAME` e a Kaggle CLI autenticada.

## 6. Testes

```bash
npm test               # testes unitários (Jest)
npm run test:e2e       # testes e2e da API (usa o banco do .env)
```

Os testes de interface (Cypress) ficam no repositório do front-end.

## 7. Publicação (deploy)

1. Provisione um servidor com Node.js 24, PostgreSQL 17 e Ollama (com `gemma3:1b` e o modelo ajustado importado).
2. Crie o banco e carregue os scripts da seção 3.
3. Configure o `.env` de produção, com `AUTH_SECRET` e `ADMIN_PASSWORD` próprios.
4. Gere e execute a versão de produção:
   ```bash
   npm ci
   npm run build
   npm run start:prod
   ```
5. Publique o front-end apontando `VITE_API_URL` para o endereço público da API.

## Estrutura

```
src/
  address, phone, credit-card, customer   cadastro do cliente
  book, stock                             catálogo, cadastro de livros, precificação e estoque
  order, coupon, exchange, notification   carrinho, compra, cupons, status do pedido e trocas
  analytics                               análise de vendas por categoria (gráfico)
  chatbot                                 chatbot com IA generativa, guardrails e ajuste fino
  auth, settings, transaction-log         perfis de acesso, configurações e log de transações
scripts/      massas de dados, cupom de troca e exportação do banco
database/     scripts SQL de criação e carga
test/         testes e2e da API
```
