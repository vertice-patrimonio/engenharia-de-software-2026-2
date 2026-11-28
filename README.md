# Vértice — Carteira de Investimentos

Projeto desenvolvido para a disciplina de **Engenharia de Software** do curso de Ciência da Computação da Universidade Federal do Tocantins (UFT) — **2026/2**.

- **Aplicação em produção:** <https://engenharia-de-software-2026-2.vercel.app/>
- **Repositório:** <https://github.com/vertice-patrimonio/engenharia-de-software-2026-2>

## Equipe e Papéis

| Integrante | Frente de Atuação |
| :--- | :--- |
| **Gustavo Ferreira dos Santos** | Desenvolvimento Full-Stack (Back-end e Front-end) |
| **Vitor Gabriel Gomes de Brito** | Desenvolvimento Full-Stack (Back-end e Front-end) |
| **João Pedro de Oliveira Leite Gonzaga** | Desenvolvimento Full-Stack (Back-end e Front-end) |
| **Gustavo Henrique Martins** | Engenharia de Banco de Dados |
| **Vitor Rodrigues dos Santos** | Engenharia de Banco de Dados |

## Sobre o Projeto

O **Vértice** é uma aplicação web responsiva desenvolvida para auxiliar investidores a centralizar, organizar e acompanhar suas carteiras de investimentos de forma simples e segura.

A aplicação permite registrar ativos, acompanhar a composição patrimonial, registar aportes e retiradas, e consultar cotações atualizadas da B3 sem exigir dados pessoais sensíveis como CPF ou credenciais bancárias.

## Funcionalidades Implementadas

### Usuário e Segurança

- Cadastro de usuário com minimização de dados (**nome, e-mail e senha**, sem exigência de CPF);
- Criação automática da carteira inicial no registo da conta;
- Autenticação segura com hash criptográfico **Argon2id** e sessão via **JWT** em cookies `HTTP-only`;
- Isolamento estrito de dados por utilizador autenticado.

### Carteira e Ativos

- Adição, edição e remoção de ativos na carteira;
- Consulta do valor total investido e distribuição percentual da carteira;
- Integração com a API externa **Brapi** para cotações e importação de ativos da B3;
- Registo de movimentações (aportes/compras e retiradas/vendas) e consulta de histórico de transações.

## Tecnologias e Automatizações

- **Front-end e Back-end:** Next.js (App Router), React, TypeScript e Tailwind CSS.
- **Banco de Dados:** PostgreSQL hospedado no Supabase (`pg` com consultas parametrizadas).
- **Cotações de Mercado:** Integração com a API Brapi.
- **Qualidade, Segurança e CI/CD:** GitHub Actions (Prettier, ESLint, Jest, Playwright e CodeQL) e Deploy Contínuo na Vercel.

## Documentação do Projeto

- [`PROCESSO.md`](PROCESSO.md) — Processo ágil iterativo e incremental, cadência semanal, automatizações e papéis da equipa.
- [`DESCOBERTA.md`](DESCOBERTA.md) — Descoberta do problema, personas, fontes CVM, necessidades, escopo, MVP e riscos.
- [`REQUISITOS.md`](REQUISITOS.md) — Glossário, backlog priorizado, histórias de utilizador, casos de uso, RNFs e regras de negócio.
- [`DADOS-PESSOAIS.md`](DADOS-PESSOAIS.md) — Inventário de dados pessoais, proteção, retenção e decisões de privacidade.
- [`ARQUITETURA.md`](ARQUITETURA.md) — Visão arquitetural, responsabilidades, implantação, verificações, decisões e contrato da API.

## Como Executar Localmente

### Pré-requisitos

- Node.js (v18 ou superior) e npm instalados.
- Instância PostgreSQL (local via Docker Compose ou Supabase) e chave da API Brapi.

### Instalação e execução

1. Clone o repositório e entre na pasta da aplicação:

```bash
git clone [https://github.com/vertice-patrimonio/engenharia-de-software-2026-2.git](https://github.com/vertice-patrimonio/engenharia-de-software-2026-2.git)
cd engenharia-de-software-2026-2/carteira-investimentos
