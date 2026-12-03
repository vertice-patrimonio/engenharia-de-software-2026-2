# Processo de Desenvolvimento

## 1. Escolha e Justificativa

Adotamos um processo **Ágil, Iterativo e Incremental**, organizado em ciclos curtos de **1 semana**.

### Justificativa pelo contexto e pela incerteza do projeto

De acordo com o critério de escolha de processos (*resolver primeiro a incerteza mais cara*), a principal incerteza do nosso projeto não está na tecnologia conhecida (Next.js, TypeScript e Supabase), mas na **descoberta, priorização e validação dos requisitos** da carteira de investimentos ao longo do semestre. Por isso, descartamos abordagens sequenciais rígidas (como Cascata ou Modelo V) e adotamos:

- **Desenvolvimento Incremental:** entregamos funcionalidades completas e utilizáveis em pequenos lotes a cada semana (ex.: autenticação, painel de cotações, registro de operações, consolidação da carteira), em vez de integrar tudo apenas no final.
- **Desenvolvimento Iterativo:** revisitamos e refinamos funcionalidades já entregues com base no feedback das demonstrações semanais e na validação técnica (ex.: evolução da busca de ativos da B3 e ajuste na coleta de dados do usuário).

### Avaliação dos cinco fatores (Boehm e Turner)

- **Tamanho (5 integrantes):** equipe pequena, favorece comunicação direta e coordenação leve — **Ágil**.
- **Criticidade (baixa a moderada):** o sistema armazena apenas dados básicos de acesso (nome, e-mail e hash de senha) e registros de ativos financeiros informados pelo próprio usuário, sem coleta de CPF ou dados bancários sensíveis — **Ágil**.
- **Dinamismo (alto):** os requisitos são refinados continuamente a cada encontro da disciplina e revisão de backlog — **Ágil**.
- **Pessoal (primeira experiência conjunta da equipe):** exige regras explícitas de revisão, definição de pronto e checklists para evitar falhas de coordenação — **Práticas estruturadas (plano-dirigido leve)**.
- **Cultura (adaptativa com rastreabilidade):** mudanças de escopo ou processo são aceitas, desde que justificadas e registradas neste documento e no histórico do repositório — **Ágil**.

---

## 2. Cadência da Iteração (Ciclo Semanal)

- **Duração do ciclo:** 1 semana (de quinta-feira a quarta-feira).
- **Planejamento (30 min — segunda-feira, às 19h30):** seleção e priorização dos itens do backlog para a semana, definição de responsáveis e quebra em tarefas.
- **Execução e acompanhamento contínuo:** desenvolvimento em branches curtas (`feat/...`, `fix/...`, `docs/...`), revisão por Pull Request e alinhamento assíncrono diário.
- **Demonstração e revisão (segunda-feira):** apresentação funcional do incremento concluído na semana e validação dos critérios de aceitação.
- **Retrospectiva (10 min — logo após a demonstração):** identificação de gargalos no fluxo de trabalho e registro de ajustes no processo, se necessário.

---

## 3. Processo, Métodos, Ferramentas e Automatizações

Para evitar confundir o fluxo de trabalho com os instrumentos utilizados, a equipe separa explicitamente os três níveis e suas automatizações:

| Dimensão | Definição no Projeto |
| :--- | :--- |
| **Processo** | Ciclos semanais iterativos e incrementais com planejamento, entrega em pequenos lotes, revisão e retrospectiva. |
| **Métodos e Práticas** | Commits atômicos (*Conventional Commits*), desenvolvimento baseado em branches curtas, revisão obrigatória via Pull Request, critérios de aceitação verificáveis, testes automatizados (unidade, integração e E2E) e análise estática de segurança. |
| **Ferramentas** | Git e GitHub (versionamento, Issues, Pull Requests e GitHub Actions), Prettier (formatação), ESLint (linting), Jest e Playwright (testes), CodeQL (segurança), Vercel (hospedagem) e Supabase (banco de dados). |

### Automatizações Implementadas no Fluxo

- **Integração Contínua (CI via GitHub Actions):** a cada *push* ou *Pull Request*, a esteira executa automaticamente a verificação de formatação (`prettier --check`), análise estática de código (`eslint`), testes unitários e de integração (`jest`) com injeção segura de *secrets* e testes ponta a ponta (`playwright`).
- **Análise Automatizada de Segurança (CodeQL):** varredura automática de vulnerabilidades no código-fonte a cada *Pull Request* e *merge* na branch `main`.
- **Entrega Contínua (CD via Vercel):** publicação automática da versão estável em produção (`https://engenharia-de-software-2026-2.vercel.app/`) após a aprovação e integração na `main`.
- **Ingestão e Atualização Automatizada de Dados (API Brapi + Supabase):** rotina automatizada de consulta sequencial de cotações ao vivo (com tratamento de *rate limit*) e importação dinâmica de novos ativos da B3 para o banco de dados.

---

## 4. Papéis e Responsabilidades

Para garantir responsabilidade clara e rastreabilidade nas entregas da equipe de 5 integrantes:

| Integrante | Papel e Frente de Atuação | Responsabilidades Principais |
| :--- | :--- | :--- |
| **Gustavo FS** | Desenvolvimento Full-Stack (Back-end e Front-end) | Implementação de rotas de API, interfaces do painel, integração com serviços externos (Brapi), automação de CI/CD, escrita de testes e revisão de Pull Requests. |
| **Vitor Gabriel** | Desenvolvimento Full-Stack (Back-end e Front-end) | Desenvolvimento de funcionalidades do front-end e back-end, validação de regras de negócio, testes automatizados e *code review*. |
| **João Pedro** | Desenvolvimento Full-Stack (Back-end e Front-end) | Construção de componentes de interface e endpoints da aplicação, cobertura de testes e revisão cruzada de código. |
| **Gustavo Henrique** | Engenharia de Banco de Dados | Modelagem relacional, criação e manutenção de tabelas, constraints, políticas e scripts no Supabase, além de validação de integridade dos dados. |
| **Vitor Rodrigues** | Engenharia de Banco de Dados | Estruturação e evolução do esquema de banco de dados, consultas SQL, migrações, seed de ativos e apoio na integração entre API e banco. |

*Nota sobre responsabilidades compartilhadas:* Todos os integrantes participam do planejamento semanal, da abertura e fechamento de Issues vinculadas aos seus Pull Requests e da revisão cruzada antes do merge na branch `main`.

---

## 5. Critérios de Conclusão (Definition of Done)

Um item de backlog só é considerado concluído quando atende a todas as condições abaixo:

- Código ou documentação implementados conforme os critérios de aceitação da Issue.
- Todas as verificações automatizadas do GitHub Actions aprovadas (Prettier, ESLint, testes no Jest, testes E2E no Playwright e análise de segurança do CodeQL).
- Ausência de defeitos críticos conhecidos no fluxo entregue.
- Revisado e aprovado por pelo menos um outro membro da equipe via Pull Request.
- Integrado na branch `main` (com deploy validado na Vercel) e com a Issue correspondente fechada e vinculada ao Pull Request.

---

## 6. Histórico de Revisão do Processo

- **2026-09-23:** Criação da primeira versão do documento de processo da equipe.
- **2026-11-28:** Remoção do Modelo V (adoção formal do modelo Iterativo e Incremental com ciclos semanais), atualização do fator de criticidade após a remoção da exigência de CPF no cadastro, detalhamento das automatizações de CI/CD, segurança (CodeQL) e ingestão de ativos, e registro da divisão oficial de papéis da equipe.
