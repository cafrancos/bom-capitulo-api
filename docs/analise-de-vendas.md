
# Análise de vendas por categoria: como o código funciona

Requisitos atendidos: **RF0055** (histórico de vendas por categoria), **RNF0043** (gráfico de linhas, uma cor por categoria) e **RNF0011** (resposta em até 1 segundo).

Regras da atividade:
- comparar categorias;
- acesso somente do administrador;
- eixo X agrupado por mês/ano;
- considerar somente compras **ENTREGUE**;
- medida: valor total das vendas em reais.

---

## 1. Visão geral

O sistema tem duas partes que conversam por HTTP:

| Parte | Tecnologia | Papel |
|---|---|---|
| **Back-end** (`bom-capitulo-api`) | NestJS + TypeORM + PostgreSQL | Guarda os dados, aplica as regras e responde à API |
| **Front-end** (`bom-capitulo-frontend`) | React + Vite + Google Charts | Mostra a tela, chama a API e desenha o gráfico |

### Caminho de uma consulta

```
[Tela Admin]  usuário escolhe período e categorias
     │
     │  GET /admin/analytics/sales-history?start=2026-01-01&end=2026-06-30&categories=Ficção,Suspense
     │  Authorization: Bearer <token do admin>
     ▼
[AdminGuard]          o token é de administrador?        não → 401 / 403
     ▼
[DTO]                 as datas e as categorias são válidas?   não → 400
     ▼
[Controller]          recebe a requisição e chama o service
     ▼
[Service]             aplica as regras e consulta o banco
     ▼
[PostgreSQL]          soma as compras ENTREGUE por mês e categoria
     ▼
[Tela Admin]          desenha o gráfico de linhas e a tabela
```

---

## 2. Arquitetura do back-end (NestJS)

O NestJS organiza o código em **camadas**, cada uma com uma responsabilidade. Isso facilita testar, entender e alterar uma parte sem mexer nas outras.

| Camada | Arquivo | Para que serve | Analogia |
|---|---|---|---|
| **Module** | `*.module.ts` | Agrupa as peças de uma funcionalidade e as registra no sistema | A "pasta" que o Nest enxerga |
| **Controller** | `*.controller.ts` | Recebe a requisição HTTP (rota, parâmetros) e devolve a resposta. **Não tem regra de negócio** | O atendente do balcão |
| **Service** | `*.service.ts` | Contém a **regra de negócio** e o acesso ao banco | A cozinha, onde o trabalho é feito |
| **DTO** | `dto/*.dto.ts` | Define o formato dos dados de entrada e os valida | O formulário com campos obrigatórios |
| **Guard** | `*.guard.ts` | Decide se a requisição pode passar (controle de acesso) | O segurança na porta |
| **Spec** | `*.spec.ts` | Testes automatizados | A inspeção de qualidade |

**Injeção de dependência.** O controller não cria o service com `new`. Ele declara o que precisa no construtor, e o Nest entrega a instância:

```ts
constructor(private readonly analyticsService: AnalyticsService) {}
```

Nos testes, isso permite trocar o banco por um falso (mock).

---

## 3. Back-end: arquivos e funções

### 3.1 Módulo de análise: `src/analytics/`

#### `analytics.module.ts`

```ts
@Module({ controllers: [AnalyticsController], providers: [AnalyticsService] })
export class AnalyticsModule {}
```

- Registra o controller e o service da análise.
- É importado no `app.module.ts`. Sem isso, as rotas não existiriam.

#### `analytics.controller.ts`: as rotas

```ts
@Controller('admin/analytics')     // prefixo das rotas
@UseGuards(AdminGuard)             // todas as rotas exigem administrador
export class AnalyticsController {
  @Get('categories')      categories()                    // GET /admin/analytics/categories
  @Get('sales-history')   salesHistory(@Query() query)    // GET /admin/analytics/sales-history
}
```

- `@Query()` pega os parâmetros da URL (`?start=...&end=...`) e os valida com o DTO.
- O controller só repassa para o service.

#### `dto/sales-history-query.dto.ts`: validação da entrada

| Campo | Validação | Mensagem de erro |
|---|---|---|
| `start`, `end` | `@Matches` com o formato `AAAA-MM-DD` | "Informe a data de início no formato AAAA-MM-DD" |
| `categories` | `@Transform` converte `"Ficção,Suspense"` em `["Ficção","Suspense"]`; `@ArrayMinSize(1)` exige ao menos uma | "Selecione ao menos uma categoria" |

Se a validação falha, o Nest responde **400** sozinho, e o service nem é chamado.

#### `analytics.service.ts`: a regra de negócio

**`categories()`**
- Devolve as categorias existentes no estoque:
  ```sql
  SELECT DISTINCT category FROM stock WHERE category IS NOT NULL ORDER BY category
  ```

**`salesHistory(query)`** é a função principal. Ela segue estes passos:

1. **Valida as datas.** A data de fim não pode ser anterior à de início (RF0056).
2. **Calcula os meses** com `monthsBetween()`. Se passar de 24, recusa a consulta (RN0072).
3. **Confere as categorias.** Toda categoria pedida precisa existir. Se não existir, responde "Categoria não encontrada: X".
4. **Consulta o banco** com uma única SQL agregada:
   ```sql
   SELECT to_char(date_trunc('month', sale.local_date), 'YYYY-MM') AS month,
          s.category,
          SUM((item->>'unitPrice')::numeric * (item->>'quantity')::int) AS total
     FROM orders o
    CROSS JOIN LATERAL (SELECT (o."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE $5 AS local_date) sale
    CROSS JOIN LATERAL jsonb_array_elements(o.items) item
     JOIN stock s ON s."bookId" = (item->>'bookId')::int
    WHERE o.status = $1                          -- somente ENTREGUE
      AND sale.local_date >= $2::date            -- a partir da data de início
      AND sale.local_date < ($3::date + 1)       -- até o fim do dia da data de fim
      AND s.category = ANY($4)                   -- categorias escolhidas
    GROUP BY 1, 2
   ```

   | Trecho | O que faz |
   |---|---|
   | `jsonb_array_elements(o.items)` | Os itens do pedido ficam em JSON; transforma cada item em uma linha |
   | `JOIN stock` | Descobre a categoria de cada livro |
   | `AT TIME ZONE` | Converte a data gravada em UTC para o horário de Brasília |
   | `date_trunc('month', ...)` | Agrupa por mês |
   | `SUM(preço × quantidade)` | Valor vendido em reais |
   | `$1, $2...` | Parâmetros; evitam SQL injection |

5. **Monta a resposta.** Percorre todos os meses do período, e o mês sem venda entra como **0** (RN0073).

Exemplo de resposta:
```json
{
  "start": "2026-01-01", "end": "2026-03-31",
  "months": [{ "key": "2026-01", "label": "jan/2026" }, { "key": "2026-02", "label": "fev/2026" }],
  "series": [{ "category": "Ficção", "values": [65, 32.5], "total": 97.5 }]
}
```

**Funções auxiliares**

| Função | O que faz |
|---|---|
| `monthsBetween(start, end)` | Lista os meses do período, por exemplo `["2025-11","2025-12","2026-01"]`. Usa só ano e mês (`slice(0, 7)`) e vira o ano quando o mês passa de 12 |
| `round(value)` | Arredonda para 2 casas decimais |
| `MONTH_NAMES` | Nomes dos meses para o rótulo `jan/2026` |

### 3.2 Módulo de autenticação: `src/auth/`

Garante que **somente o administrador** acesse a análise.

| Arquivo | Função | O que faz |
|---|---|---|
| `admin-auth.controller.ts` | `login()` → `POST /admin/login` | Confere usuário e senha (`.env`: `ADMIN_USER`/`ADMIN_PASSWORD`; padrão `admin` / `Admin@123`) e devolve um token |
| `token.service.ts` | `sign(role, sub)` | Cria o token: `dados.assinatura`, com assinatura HMAC-SHA256 e validade de 8 h |
|  | `verify(token)` | Confere a assinatura e a validade; devolve os dados ou `null` |
| `admin.guard.ts` | `canActivate()` | Lê `Authorization: Bearer <token>`. Sem token ou token inválido: **401**. Token de cliente: **403**. Token de admin: libera |
| `auth.module.ts` | — | Módulo `@Global`, disponível para todos os módulos |

Como só o servidor conhece o segredo (`AUTH_SECRET`), ninguém consegue fabricar ou alterar um token válido.

### 3.3 Outros arquivos do back-end

| Arquivo | O que faz |
|---|---|
| `src/common/database-timezone.ts` | Conexão com o banco sempre em UTC e leitura das datas como UTC; define o fuso do negócio (`America/Sao_Paulo`). Evita que uma venda às 23h de 31/03 caia em abril |
| `src/stock/stock.entity.ts` | A tabela `stock` ganhou a coluna `category`, de onde vem a categoria de cada livro |
| `scripts/seed-sales-history.mjs` | `npm run seed:vendas`: cria 65 compras de nov/2025 a out/2026 (53 ENTREGUE) para alimentar o gráfico |

---

## 4. Arquitetura do front-end (React)

O front separa **tela** de **acesso à API**:

| Camada | Pasta | Papel |
|---|---|---|
| **Páginas** | `src/pages/` | Telas completas, com estado (`useState`) e efeitos (`useEffect`) |
| **Componentes** | `src/components/` | Peças reutilizáveis de tela |
| **Serviços** | `src/services/` | Funções que chamam a API (axios). A tela não monta URL nem cabeçalho |

Se uma rota mudar, só o serviço precisa ser alterado.

---

## 5. Front-end: arquivos e funções

### 5.1 `src/services/adminAuthService.ts`: sessão do administrador

| Função | O que faz |
|---|---|
| `loginAdmin(usuario, senha)` | Chama **`POST /admin/login`** e guarda o token no `sessionStorage` |
| `getAdminSession()` | Lê a sessão guardada (ou `null`) |
| `clearAdminSession()` | Apaga a sessão (botão "Sair") |
| `adminAuthHeader()` | Devolve `{ Authorization: "Bearer <token>" }` para as chamadas restritas |

### 5.2 `src/services/analyticsService.ts`: chamadas da análise

| Função | O que faz |
|---|---|
| `getAnalyticsCategories()` | Chama **`GET /admin/analytics/categories`** |
| `getSalesHistory(inicio, fim, categorias)` | Chama **`GET /admin/analytics/sales-history`** e mede o tempo da resposta com `performance.now()` (RNF0011) |
| `formatMoney(valor)` | Formata como `R$ 1.234,50` |
| `SalesHistory` (interface) | Tipo TypeScript com o formato da resposta da API |

### 5.3 `src/components/DateField.tsx`: calendário em português

- **Por que existe:** o calendário nativo do `<input type="date">` segue o idioma do navegador e aparecia em inglês. Este componente usa `react-datepicker` com o idioma `pt-BR` do `date-fns`.
- **Formato:** mostra a data em `dd/mm/aaaa`, mas entrega para a tela em `AAAA-MM-DD`, o formato da API.
- **Funções internas:**
  - `toDate()`: converte texto em data.
  - `toIsoDate()`: converte data em texto.
- **Validação ao digitar:** `strictParsing` só aceita a data completa, para não consultar o "ano 2" enquanto se digita "2026".

### 5.4 `src/pages/Login.tsx`

- No perfil administrador, chama `loginAdmin()` e vai para `/admin`.
- Com senha errada, mostra a mensagem de erro.

### 5.5 `src/pages/Admin.tsx`: aba "Gráfico de Análise"

| Parte | O que faz |
|---|---|
| Proteção da página | Sem sessão de admin, volta para a tela inicial |
| `defaultPeriod()` | Período inicial: últimos 12 meses até hoje |
| 1º `useEffect` | Ao abrir a aba, chama `getAnalyticsCategories()` e deixa todas marcadas |
| 2º `useEffect` | Sempre que muda o período ou as categorias, chama `getSalesHistory()`. A variável `current` descarta respostas antigas que cheguem depois de uma consulta mais nova |
| `handleToggleCategory()` | Marca ou desmarca uma categoria |
| `chartData` | Converte a resposta da API para o formato do Google Charts (veja abaixo) |
| `categoryColors` | Cor fixa por categoria (RNF0043) |
| `noSales` | Sem vendas no período, o eixo vai de R$ 0 a R$ 100 (evita eixo negativo) |
| `<Chart chartType="LineChart">` | Gráfico do Google (`react-google-charts`): X = mês/ano, Y = vendas em R$, valores formatados em reais |
| Tabela `sales-table` | Mesmos valores do gráfico, com o total, para conferência |
| "Consulta respondida em X ms" | Tempo de resposta exibido na tela |

Formato que o Google Charts espera em `chartData`: a primeira linha é o cabeçalho e cada linha seguinte é um mês.
```
["Mês",      "Ficção", "Suspense"]
["jan/2026",  65,       36.4     ]
["fev/2026",  32.5,     0        ]
```

---

## 6. Onde a API é usada

| Rota do back-end | Função do front | Arquivo do front | Quem usa | Para quê |
|---|---|---|---|---|
| `POST /admin/login` | `loginAdmin()` | `adminAuthService.ts` | `Login.tsx` | Login do admin; recebe o token |
| `GET /admin/analytics/categories` | `getAnalyticsCategories()` | `analyticsService.ts` | `Admin.tsx` | Lista de categorias |
| `GET /admin/analytics/sales-history` | `getSalesHistory()` | `analyticsService.ts` | `Admin.tsx` | Valores do gráfico |

---

## 7. Testes automatizados

| Tipo | Onde | Comando | O que verifica |
|---|---|---|---|
| Unitário (back) | `src/analytics/analytics.service.spec.ts`, `src/auth/*.spec.ts` | `npm test` | Agrupamento por mês, zero em mês vazio, virada de ano, validações, token, 401/403 |
| Ponta a ponta (back) | `test/analise-vendas.e2e-spec.ts` | `npm run test:analise` | Cenários 1, 2 e 4 a 8 chamando a API, com banco de teste (o 3, gráfico de linhas, só existe na tela) |
| Interface (Cypress) | `cypress/e2e/analise-vendas/01..08` | `npm run cy:analise` | Cenários 1 a 8 na tela, com capturas |

No Cypress, `helpers.ts` concentra os passos comuns:
- `openChart()`: abre a aba já logado como admin.
- `setPeriod()` e `typeDate()`: digitam as datas.
- `selectCategories()`: escolhe as categorias.
- `expectedSales()`: calcula o valor esperado **por outro caminho**, somando os pedidos entregues, para comparar com o gráfico.
- `expectTable()`: confere a tabela.
- `screenshotChart()`: tira a captura.

A tarefa `clearCurrentMonthTestSales` (em `cypress.config.ts`) zera as vendas de teste do mês atual antes do cenário 6.

### Cenários do roteiro

| Nº | Cenário | O que prova |
|---|---|---|
| 1 | Consulta de uma categoria | Valores mensais = soma das vendas ENTREGUE |
| 2 | Comparação entre categorias | Uma linha por categoria |
| 3 | Gráfico de linhas | Eixo X mês/ano, eixo Y em R$, legenda |
| 4 | Alteração do período | Mudar início ou fim gera novo resultado |
| 5 | Status diferente de ENTREGUE | Compra em transporte não entra |
| 6 | Compra passa a ENTREGUE | Após a entrega, o valor entra no gráfico |
| 7 | Acesso somente do administrador | Cliente e visitante são barrados |
| 8 | Tempo de resposta | Consulta em menos de 1 segundo |
