# Plano e Rastreabilidade de Testes — Vértice Patrimônio

Este documento descreve a estratégia de testes automatizados, a rastreabilidade entre os requisitos da aplicação e os casos de teste implementados, as omissões deliberadas, bem como as instruções para execução local e integração contínua (CI).

---

## 1. Arquitetura e Ferramentas de Teste

| Camada de Teste | Ferramenta / Stack | Diretório | Objetivo |
| :--- | :--- | :--- | :--- |
| **Unidade, Componentes (UI) e Contrato de API** | Jest + React Testing Library (RTL) | `carteira-investimentos/__tests__/` | Validar regras de formatação, renderização condicional, estados de carregamento/erro e respostas HTTP/contratos da API interna. |
| **Ponta a Ponta (E2E)** | Playwright | `carteira-investimentos/e2e/` | Simular a jornada completa do usuário no navegador real (`/cadastro` → `/login` → `/dashboard` → `/transacoes`), com persistência em PostgreSQL e isolamento de chamadas externas via interceptação de rede (`page.route`). |
| **Qualidade, Estilo e Segurança** | ESLint, Prettier e CodeQL | Raiz e GitHub Actions | Garantir padronização de código, formatação e análise estática de vulnerabilidades antes do merge. |

---

## 2. Casos de Teste Automatizados e Rastreabilidade

### 2.1. Testes de Unidade, Componentes e API (`__tests__/`)

| Arquivo | Caso de Teste | Requisito Relacionado | Descrição / Comportamento Validado |
| :--- | :--- | :--- | :--- |
| `__tests__/CardAtivo.test.tsx` | **CT-UI-01** | `HU-02`, `UC-02` | Renderização correta de ticker (`symbol`), nome da empresa (`longName`) e preço formatado em Real (`BRL`). |
| `__tests__/CardAtivo.test.tsx` | **CT-UI-02** | `HU-02`, `UC-02` | Exibição de variação percentual positiva e negativa com estilos visuais correspondentes. |
| `__tests__/CardAtivo.test.tsx` | **CT-UI-03** | `RNF-05` | Tratamento seguro de valores ausentes ou opcionais no contrato da API Brapi. |
| `__tests__/PainelAtivos.test.tsx` | **CT-UI-04** | `UC-02`, `RNF-04` | Exibição do estado de carregamento (*loading*) enquanto aguarda resposta de `/api/cotacao`. |
| `__tests__/PainelAtivos.test.tsx` | **CT-UI-05** | `HU-02`, `UC-02` | Renderização da lista de ativos após resposta bem-sucedida da API mockada. |
| `__tests__/PainelAtivos.test.tsx` | **CT-UI-06** | `RNF-05` | Exibição de mensagem amigável de erro quando `/api/cotacao` retorna falha HTTP (`!resposta.ok`). |
| `__tests__/cotacaoApi.test.ts` | **CT-API-01** | `RNF-02`, `RNF-05` | Retorno de HTTP `500` com mensagem estruturada quando `BRAPI_KEY` não está configurada no ambiente. |
| `__tests__/cotacaoApi.test.ts` | **CT-API-02** | `RNF-05` | Tratamento de falha externa (ex.: HTTP `429 Too Many Requests` da Brapi) sem quebrar o servidor. |
| `__tests__/cotacaoApi.test.ts` | **CT-API-03** | `UC-02` | Retorno de HTTP `200` com os dados de cotação formatados conforme o contrato esperado pelo front-end. |

### 2.2. Testes Ponta a Ponta — E2E (`e2e/`)

| Arquivo | Caso de Teste | Requisito Relacionado | Descrição / Comportamento Validado |
| :--- | :--- | :--- | :--- |
| `e2e/fluxo-carteira.spec.ts` | **CT-E2E-01** | `HU-01`, `DADOS-PESSOAIS` | Preenchimento e submissão do formulário mínimo em `/cadastro` (sem CPF) com redirecionamento para `/login`. |
| `e2e/fluxo-carteira.spec.ts` | **CT-E2E-02** | `RNF-02`, `RNF-03` | Login em `/login` com credenciais válidas, criação de sessão via cookie `HTTP-only` e redirecionamento para `/dashboard`. |
| `e2e/fluxo-carteira.spec.ts` | **CT-E2E-03** | `HU-02`, `UC-02` | Validação dos totalizadores (`Patrimônio Total Consolidado`), tabela de custódia (`PETR4 - Petrobras PN`) e cotações ao vivo via mock da rota `/api/cotacao`. |
| `e2e/fluxo-carteira.spec.ts` | **CT-E2E-04** | `HU-06`, `UC-05` | Navegação para `/transacoes`, validação dos cards de resumo (`Total movimentado`, `Total em compras`, `Total em vendas`, `Dividendos recebidos`), busca textual por ativo (`WEGE3`), filtro por tipo (`Dividendo`) e persistência após recarregamento (`F5`). |

---

## 3. Omissões Deliberadas

- **Chamadas reais à API externa (Brapi) na suíte E2E:** Deliberadamente interceptadas via `page.route` no Playwright para evitar falhas intermitentes por *rate limit* (HTTP `429`), indisponibilidade de rede ou exposição de chaves reais durante a execução no CI.
- **Testes de carga e estresse:** Fora do escopo do MVP acadêmico (`REQUISITOS.md`), priorizando cobertura funcional dos fluxos críticos de autenticação, persistência e isolamento de dados por usuário.

---

## 4. Como Executar Localmente

Entre na pasta da aplicação (`cd carteira-investimentos`) e utilize os comandos abaixo:

```bash
# 1. Subir o banco de dados PostgreSQL de teste
docker compose up -d

# 2. Instalar dependências (caso ainda não tenha instalado)
npm install

# 3. Verificar regras de lint e estilo
npm run lint

# 4. Executar testes unitários, de componentes e de API (Jest + RTL)
npm test

# 5. Gerar relatório de cobertura de código
npm run test:coverage

# 6. Executar testes Ponta a Ponta (Playwright)
npm run test:e2e
