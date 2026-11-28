# Arquitetura

## Visão geral

O **Vértice — Carteira de Investimentos** adota uma arquitetura web monolítica modular (*Full-Stack*) construída com **Next.js (App Router)** e **TypeScript**, separando claramente a camada de apresentação (*Front-end*), a camada de lógica de negócio e APIs (*Back-end*), a persistência relacional (**PostgreSQL / Supabase**) e a integração externa de cotações (**API Brapi**).

- **Diagrama de arquitetura:** [Arquitetura do Sistema](diagrams/arquitetura.mmd)

## Responsabilidades

| Parte | Sabe | Faz |
| :--- | :--- | :--- |
| Front-end (React / Next.js Client) | Estado da interface, sessão visual e regras básicas de formulário | Renderiza as telas responsivas, realiza validações prévias de entrada (apoio ao usuário) e consome os *Route Handlers* |
| Back-end (Next.js Route Handlers / Server) | Regras de negócio do domínio, identidade da sessão (JWT) e credenciais de integração | Autentica requisições, valida todos os dados recebidos, isola consultas por usuário, consulta a API Brapi e calcula totais/composição |
| Banco de Dados (PostgreSQL / Supabase) | Esquema relacional (`usuarios`, `carteiras`, `investimentos`, `operacoes`), restrições de integridade e índices | Persiste os dados de forma transacional, garante unicidade de e-mail (`UNIQUE`) e aplica exclusão em cascata (`ON DELETE CASCADE`) |
| Serviço Externo (API Brapi) | Cotações e metadados públicos de ativos negociados na B3 | Fornece preços atualizados mediante requisição autenticada via chave de API no servidor |

## Onde cada parte roda

- **Cliente (Navegador Web — Desktop e Mobile):** Executa a interface React/Next.js e mantém o cookie de sessão `HTTP-only` enviado automaticamente nas requisições.
- **Servidor de Aplicação (Vercel):** Hospeda a aplicação Next.js *Full-Stack* em nuvem, executando renderização no servidor (SSR) e os *Route Handlers* (`/api/*`) com deploy contínuo integrado ao GitHub.
- **Servidor de Banco de Dados (Supabase):** Executa a instância gerenciada do PostgreSQL, acessível exclusivamente pelo back-end via conexão criptografada (`SSL`) e consultas SQL parametrizadas (`pg`).
- **Serviço Externo (Brapi):** Infraestrutura de terceiros consumida exclusivamente pelo back-end para evitar exposição da variável `BRAPI_KEY` no navegador.
- **Diagrama de implantação:** [Implantação do Sistema](diagrams/implantacao.mmd)

## Contrato da API

A comunicação entre o front-end e o back-end ocorre via HTTP/JSON através dos *Route Handlers* do Next.js (`/api/auth/*`, `/api/carteira`, `/api/investimentos/*`, `/api/operacoes` e `/api/cotacoes`):

- **Especificação e exemplos de requisições/respostas:** [Contrato de Operações da API](contrato/operacoes.md)

## Verificações

As regras de validação e controle de acesso são aplicadas no front-end apenas para feedback imediato, sendo **obrigatoriamente revalidadas no back-end** (fonte da verdade):

| Verificação | Front-end | Back-end |
| :--- | :--- | :--- |
| Autenticação e sessão ativa | Redireciona rotas protegidas para a tela de login se não houver sessão | Valida o token JWT no cookie `HTTP-only` e retorna HTTP `401` se inválido ou ausente |
| Isolamento de propriedade (autorização) | Exibe apenas os dados retornados para a conta logada | Filtra todas as queries SQL pelo `usuario_id` da sessão, bloqueando acesso cruzado (`403`/`404`) |
| Cadastro mínimo (sem CPF) | Solicita apenas nome, e-mail e senha no formulário | Rejeita cadastros sem campos obrigatórios (`400`) ou com e-mail já existente (`409`) |
| Dados de investimento e movimentação | Impede envio de campos vazios ou valores negativos no formulário | Valida tipos, quantidade $> 0$ e valor $> 0$, retornando HTTP `400` ou `422` em caso de violação |
| Disponibilidade da API externa (Brapi) | Exibe indicador de carregamento e valores da carteira | Captura falhas ou *rate limit* da API externa e aplica *fallback* para os valores cadastrados localmente |

## Qualidades e custos

| Qualidade | Requisito | Decisão | Custo aceito |
| :--- | :--- | :--- | :--- |
| Segurança e Privacidade | `RNF-02`, `RNF-03` | Hash de senha com **Argon2id**, sessão via cookie `HTTP-only` (`SameSite=Lax`, `Secure`), consultas SQL parametrizadas (`pg`) e não coleta de CPF | Maior tempo de CPU no servidor durante login/cadastro devido ao custo computacional intencional do Argon2id |
| Resiliência e Disponibilidade | `RNF-05` | Isolamento da integração com a API Brapi no back-end com *fallback* para os valores armazenados no PostgreSQL | Em caso de indisponibilidade da Brapi, cotações em tempo real ficam temporariamente indisponíveis, mantendo o restante da carteira operacional |
| Desempenho | `RNF-04` | Arquitetura monolítica *Full-Stack* no Next.js com consultas indexadas por `usuario_id` e `carteira_id` | Acoplamento de deploy entre front-end e APIs no mesmo repositório e projeto Vercel |
| Manutenibilidade e Qualidade | `PROCESSO.md` | Tipagem estática com TypeScript e validação automatizada via GitHub Actions (Prettier, ESLint, Jest, Playwright e CodeQL) | Tempo adicional na esteira de CI antes da aprovação de Pull Requests |

## Decisões

| ID | Decisão | Motivo | Consequência aceita | Situação |
| :--- | :--- | :--- | :--- | :--- |
| ARQ-01 | Arquitetura monolítica *Full-Stack* com Next.js (App Router) | Reduzir sobrecarga operacional e acelerar entregas incrementais da equipe durante o semestre | Front-end e back-end compartilham o mesmo ciclo de build e implantação na Vercel | Implementada |
| ARQ-02 | Autenticação stateless via JWT em cookie `HTTP-only` com senhas em Argon2id | Proteger tokens contra XSS no navegador e credenciais contra vazamento | Necessidade de gerenciar expiração de cookie e rotação de `JWT_SECRET` via variáveis de ambiente | Implementada |
| ARQ-03 | Acesso ao PostgreSQL (Supabase) via SQL parametrizado (`pg`) sem ORM pesado | Controle direto sobre queries, joins e apagamento lógico (`ativo = true`) | Escrita manual das consultas SQL e controle explícito de migrações/esquema | Implementada |
| ARQ-04 | Proxy de cotações Brapi no back-end com *fallback* local | Evitar exposição da `BRAPI_KEY` no cliente e garantir funcionamento mesmo com falhas da API externa | Latência adicional nas requisições que consultam cotações externas | Implementada |
| ARQ-05 | Minimização de dados pessoais (identificação exclusiva por e-mail, sem CPF) | Eliminar coleta de dado sensível desnecessário (Capítulo 13 / LGPD) | Impossibilidade de realizar validações fiscais ou integrações que exijam CPF | Implementada |

## Pontos em aberto

- **Upload de arquivos/comprovantes (Capítulo 14):** Não aplicável ao escopo atual, pois o sistema não realiza upload de arquivos binários ou notas de corretagem. Caso seja incluído em evolução futura, exigirá armazenamento de objetos isolado (ex.: Supabase Storage) com URLs assinadas.
- **Identificação e permissão nas operações (Capítulo 13):** Resolvido — todas as operações exigem sessão JWT válida e restringem leitura/escrita ao `usuario_id` autenticado (documentado em `DADOS-PESSOAIS.md`).
- **Auditoria de endpoints internos de diagnóstico:** Garantir que rotas auxiliares de verificação de banco (como `/api/db-check`) permaneçam desabilitadas ou protegidas em ambiente de produção.

## Histórico de revisão

- **2026-09-17:** Primeira versão (Encontro 7).
- **2026-11-28:** Preenchimento completo da arquitetura do sistema Vértice (Next.js, Supabase, Vercel e Brapi), alinhamento com os diagramas `arquitetura.mmd` e `implantacao.mmd`, vinculação ao `contrato/operacoes.md`, registro das verificações, qualidades/custos e decisões arquiteturais (segurança Argon2id e minimização de dados sem CPF).
