# Operação do Sistema Vértice — Carteira de Investimentos

Este documento descreve como executar, configurar, implantar, monitorar e manter a operação do sistema **Vértice — Carteira de Investimentos**, formalizando o ambiente publicado, a governança da equipe e os procedimentos de continuidade.

## Onde roda

### Desenvolvimento

- **Status:** Implementado.
- A aplicação é executada localmente nas máquinas dos integrantes durante o desenvolvimento, localizada na pasta `carteira-investimentos` (Next.js e TypeScript).
- Para iniciar o ambiente de desenvolvimento local:

```bash
cd carteira-investimentos
npm install
npm run dev
```

A aplicação ficará disponível no endereço local informado pelo Next.js, normalmente `http://localhost:3000`.

### Ambiente Publicado (Produção e Demonstração Acadêmica)

- **Status:** Definido e ativo na Vercel.
- **Classificação:** Ambiente oficial de **Produção e Demonstração Acadêmica** da disciplina Engenharia de Software (2026/2).
- **URL Pública:** [Acessar Aplicação Vértice](https://engenharia-de-software-2026-2.vercel.app/).

### Homologação

- **Status:** Implementado via *Preview Deployments*.
- Não há servidor dedicado separado; cada *Pull Request* aberto no GitHub gera automaticamente um ambiente isolado de *Preview* na Vercel e executa a suíte de validação no GitHub Actions antes da integração na branch `main`.

### Banco de Dados

- **Produção (Nuvem):** Utiliza o **Supabase** (PostgreSQL gerenciado), acessado exclusivamente pelo back-end via SQL parametrizado (`pg`) e cliente oficial `@supabase/supabase-js`.
- **Desenvolvimento e Testes:** Utiliza instância PostgreSQL conteinerizada via **Docker Compose** (`carteira-investimentos/docker-compose.yml`), mantendo o mesmo esquema relacional (`usuarios`, `perfil_investidor`, `carteiras`, `investimentos`, `operacoes`) da produção.

## Configuração

- **Status:** Consolidado e ativo.

As variáveis de ambiente padronizadas entre desenvolvimento local (`.env.local` / `.env.example`), GitHub Secrets e painel da Vercel são:

| Variável | Onde é utilizada | Finalidade |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Back-end / Vercel | Endereço da instância PostgreSQL no Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Front-end / Back-end | Chave pública do projeto Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Back-end (Servidor) | Chave administrativa privada para operações no servidor |
| `JWT_SECRET` (alias `AUTH_SECRET`) | Back-end (Auth) | Chave secreta para assinatura e validação dos tokens JWT |
| `BRAPI_KEY` | Back-end (`/api/cotacao`) | Chave de autenticação na API de cotações da B3 (Brapi) |
| `DATABASE_URL` | Back-end / Scripts / CI | String de conexão PostgreSQL (instância local Docker ou Supabase) |

### Configuração em Desenvolvimento

- Configurar as variáveis no arquivo `.env.local` dentro de `carteira-investimentos/`, utilizando `.env.example` como referência de nomenclatura.

### Configuração na Hospedagem (Vercel)

- Todas as variáveis sensíveis estão cadastradas em **Settings → Environment Variables** no projeto da Vercel, com valores exclusivos para produção.

### Segurança Operacional

1. Não inserir senhas, tokens, chaves de API ou segredos diretamente no código-fonte.
2. Não enviar arquivos `.env` ou `.env.local` com credenciais reais para o GitHub.
3. Manter os arquivos de ambiente local protegidos pelo `.gitignore`.
4. Utilizar credenciais distintas para desenvolvimento local e ambiente hospedado.
5. Em caso de exposição acidental de credenciais, revogar e substituir imediatamente os segredos comprometidos nos provedores correspondentes.

## Testes e Integração Contínua (CI)

- **Status:** Ativo no GitHub Actions (`.github/workflows/teste.yml`).
- Executado automaticamente a cada *push* ou *Pull Request* na branch `main`.

Verificações obrigatórias na esteira:

1. Instalação das dependências (`npm install`).
2. Análise estática com ESLint (`npm run lint`).
3. Verificação de formatação com Prettier (`npm run format:check`).
4. Testes unitários, de componentes e contrato de API com Jest + RTL (`npm test`).
5. Testes ponta a ponta (E2E) com Playwright contra PostgreSQL (`npm run test:e2e`).
6. Varredura de segurança estática com **CodeQL**.

Comandos para execução local (dentro de `carteira-investimentos/`):

```bash
npm test
npm run test:coverage
npm run test:e2e
npm run lint
npm run format:check
```

- **Referências:** [`TESTES.md`](TESTES.md) e `.github/workflows/teste.yml`.

## Implantação de Versões e Rollback

- **Status:** Formalizado e ativo na Vercel.

### Procedimento de Publicação (Deploy)

1. Garantir que o *Pull Request* passou por revisão e teve todos os checks aprovados no GitHub Actions.
2. Realizar o merge na branch `main`, disparando automaticamente o build e deploy na Vercel.
3. Acompanhar o status do build no painel da Vercel até a marcação *Ready*.
4. Validar os fluxos críticos no ambiente publicado (cadastro sem CPF, login, consulta de carteira e registro de operações).

### Procedimento de Retorno à Versão Anterior (Rollback)

Caso uma nova publicação apresente instabilidade em produção:

1. Acessar o painel do projeto na **Vercel** e abrir a aba **Deployments**.
2. Localizar o último deployment estável anterior (marcado como *Ready* e sem falhas).
3. Clicar no menu de opções (`...`) do deployment estável e selecionar **Promote to Production** (ou **Instant Rollback**).
4. Confirmar a operação para restaurar imediatamente a versão anterior sem necessidade de aguardar novo build, abrindo em seguida uma *issue* de correção no GitHub.

## Banco de Dados e Segurança

- **Status:** Implementado e validado.
- O esquema relacional persiste `usuarios`, `perfil_investidor`, `carteiras`, `investimentos` (com apagamento lógico via `ativo = true`) e `operacoes`.
- Controles de segurança ativos em produção:
  1. Hash criptográfico de senhas com **Argon2id**.
  2. Sessões autenticadas via **JWT** assinados no servidor.
  3. Armazenamento de sessão em cookies `HTTP-only`, `SameSite=Lax` e `Secure` em HTTPS.
  4. Consultas SQL parametrizadas (`pg`) e isolamento estrito de registros por `usuario_id`.
- **Referências:** [`DADOS-PESSOAIS.md`](DADOS-PESSOAIS.md) e [`ARQUITETURA.md`](ARQUITETURA.md).

## Cópias de Segurança e Recuperação

- **Status:** Formalizado.
- **Estratégia de Backup:**
  1. **Frequência:** Snapshots automáticos diários gerenciados pela infraestrutura do Supabase, complementados por backups lógicos manuais (`pg_dump`) antes de alterações estruturais no esquema (`migrations`).
  2. **Armazenamento:** Retenção gerenciada na nuvem do Supabase (região isolada) e dumps pontuais armazenados em diretório privado restrito aos responsáveis pelo banco de dados (nunca no repositório Git).
  3. **Procedimento de Restauração:** Em caso de corrupção ou perda de dados, restaurar o snapshot mais recente via painel **Database → Backups** no Supabase ou importar o dump lógico via `psql "$DATABASE_URL" < backup.sql`, validando em seguida a integridade das tabelas e o login na aplicação.
  4. **Periodicidade de Verificação:** Validação do esquema e testes de restauração em ambiente local Docker realizados a cada entrega de marco da disciplina.

## Responsáveis pela Operação

- **Status:** Atribuído e formalizado.
- As responsabilidades técnicas das camadas de software estão detalhadas em [`ARQUITETURA.md`](ARQUITETURA.md). A governança operacional da equipe está distribuída conforme a tabela abaixo:

| Atividade Operacional | Responsáveis | Escopo de Atuação |
| :--- | :--- | :--- |
| **Deploy e Hospedagem (Vercel)** | **Vitor Gabriel** e **Gustavo FS** | Acompanhamento de builds, publicação na `main`, validação pós-deploy e execução de *rollback* na Vercel |
| **Gestão de Variáveis e Segredos** | **Gustavo Henrique**, **Vitor Rodrigues** e **João Pedro** | Manutenção de `.env.example`, configuração de *Environment Variables* na Vercel e *Secrets* no GitHub |
| **Banco de Dados e Backups** | **Gustavo Henrique**, **Vitor Rodrigues** e **João Pedro** | Sincronização de esquema (Docker/Supabase), acompanhamento de snapshots e testes de restauração |
| **Monitoramento de CI e Falhas** | **Gustavo Henrique**, **Vitor Rodrigues** e **João Pedro** | Acompanhamento das execuções do GitHub Actions (testes/CodeQL) e triagem de incidentes em produção |

## Histórico de revisão

- **2026-10-20:** Primeira versão do guia operacional do sistema.
- **2026-11-28:** Correção de sintaxe Markdown (`markdownlint`), alinhamento de segurança com **Argon2id** e JWT (`DADOS-PESSOAIS.md`) e atualização dos links internos.
- **2026-11-29:** Resolução integral das pendências operacionais: classificação oficial como Ambiente de Produção e Demonstração Acadêmica, documentação do procedimento de *rollback* na Vercel, política de *backups*/restauração e atribuição nominal dos responsáveis da equipe.
