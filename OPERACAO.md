# Operação do Sistema Vértice — Carteira de Investimentos

Este documento descreve como executar, configurar, implantar e acompanhar a operação do sistema **Vértice — Carteira de Investimentos**, registrando o estado atual do ambiente e as atividades operacionais da equipe.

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

### Ambiente Publicado (Produção / Demonstração)

- **Status:** Publicado na Vercel.
- A aplicação possui uma versão pública hospedada na Vercel: [Acessar Aplicação Vértice](https://engenharia-de-software-2026-2.vercel.app/).
- A classificação formal desse ambiente como produção ou demonstração final está em definição pela equipe para a entrega da disciplina.

### Homologação

- **Status:** Pendente de definição.
- Ainda não foi provisionado um ambiente separado de homologação; atualmente as validações prévias ocorrem localmente e via preview/checks de *Pull Request* antes do merge na `main`.

### Banco de Dados

- O projeto utiliza o **Supabase** como serviço de banco de dados em nuvem baseado em **PostgreSQL**, acessado pelo back-end via SQL parametrizado (`pg`) e cliente oficial `@supabase/supabase-js`.
- Também existe um ambiente PostgreSQL local configurado via **Docker Compose** (`docker-compose.yml`) para desenvolvimento e execução dos testes automatizados (Jest e Playwright).

## Configuração

- **Status:** Variáveis de ambiente identificadas; configuração dos ambientes em validação.

A aplicação utiliza variáveis de ambiente para configurar a conexão com o banco de dados, o acesso ao serviço de cotações e a proteção das sessões de autenticação:

| Variável | Finalidade |
| :--- | :--- |
| `SUPABASE_URL` | Endereço do projeto PostgreSQL no Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave pública para acesso ao Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave privada para operações administrativas no servidor |
| `AUTH_SECRET` / `JWT_SECRET` | Chave secreta para assinatura e verificação das sessões JWT |
| `BRAPI_KEY` | Chave de autenticação para consultas na API de cotações da Brapi |
| `DATABASE_URL` | String de conexão PostgreSQL utilizada pelos scripts e pelo banco local/nuvem |

### Configuração em Desenvolvimento

- As variáveis devem ser configuradas em um arquivo local `.env.local` dentro da pasta `carteira-investimentos`.
- Um arquivo `.env.example` pode ser mantido no repositório contendo apenas os nomes das variáveis e valores fictícios de exemplo.

### Configuração na Hospedagem (Vercel)

- Na versão hospedada na Vercel, todas as variáveis sensíveis (`DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`/`JWT_SECRET` e `BRAPI_KEY`) devem estar cadastradas nas configurações do projeto (*Environment Variables*).
- Caso scripts de sincronização sejam executados em nuvem, `DATABASE_URL` deve apontar para a instância acessível externamente (nunca `localhost`).

### Segurança Operacional

1. Não inserir senhas, tokens, chaves de API ou segredos diretamente no código-fonte.
2. Não enviar arquivos `.env` ou `.env.local` com credenciais reais para o GitHub.
3. Manter os arquivos de ambiente local protegidos pelo `.gitignore`.
4. Utilizar credenciais distintas para desenvolvimento local e ambiente hospedado.
5. Em caso de exposição acidental de credenciais, revogar e substituir imediatamente os segredos comprometidos nos provedores correspondentes.

## Testes e Integração Contínua (CI)

- **Status:** Configurado no GitHub Actions.
- O fluxo automatizado está definido em `.github/workflows/teste.yml` e é executado em alterações direcionadas à branch `main`, incluindo *pushes* e *pull requests*.

As verificações automatizadas incluem:

1. Instalação das dependências (`npm install`).
2. Verificação estática de código com ESLint.
3. Verificação de formatação com Prettier.
4. Execução de testes de unidade, componentes e contrato de API com cobertura (Jest + RTL).
5. Execução de testes ponta a ponta com Playwright.

Para executar as verificações localmente dentro da pasta `carteira-investimentos`:

```bash
npm test
npm run test:coverage
npm run test:e2e
npm run lint
npm run format:check
```

- **Referências:** [`TESTES.md`](TESTES.md) e `.github/workflows/teste.yml`.

## Implantação de Versões

- **Status:** Publicação contínua ativa na Vercel; procedimento de rollback em formalização.

Antes de disponibilizar novas alterações, a equipe deve:

1. Verificar se as alterações foram revisadas e integradas à branch `main`.
2. Conferir o sucesso de todas as etapas de testes automatizados na aba **Actions** do GitHub.
3. Verificar a conclusão do build e deploy na plataforma **Vercel**.
4. Acessar a aplicação publicada e validar os fluxos críticos (cadastro sem CPF, login, visualização da carteira e registro de operações).
5. Registrar eventuais falhas encontradas e aplicar correções ou reverter o deployment na Vercel (*Rollback*).

## Banco de Dados e Segurança

- **Status:** Implementação inicial ativa, com validações operacionais contínuas.
- O banco relacional mantém as tabelas `usuarios`, `perfil_investidor`, `carteiras`, `investimentos` (com apagamento lógico via `ativo = true`) e `operacoes`.
- Os mecanismos de proteção ativos no back-end incluem:
  1. Hash criptográfico de senhas com **Argon2id**.
  2. Sessões assinadas via **JWT** com validade configurada.
  3. Armazenamento do token em cookies `HTTP-only` com proteção `SameSite=Lax` e `Secure` em produção.
  4. Consultas SQL parametrizadas (`pg`) e isolamento estrito de dados por `usuario_id`.
- **Referências:** [`DADOS-PESSOAIS.md`](DADOS-PESSOAIS.md) e [`ARQUITETURA.md`](ARQUITETURA.md).

## Cópias de Segurança e Recuperação

- **Status:** Pendente de definição formal.
- A equipe deverá documentar após validação:
  1. Frequência das cópias de segurança (*backups* automáticos do Supabase/PostgreSQL ou dumps periódicos).
  2. Local seguro de armazenamento dos snapshots.
  3. Responsáveis pela execução e monitoramento.
  4. Procedimento passo a passo de restauração em caso de falha.
  5. Periodicidade dos testes de recuperação.

## Responsáveis pela Operação

- **Status:** Pendente de atribuição nominal.
- As responsabilidades técnicas de front-end, back-end, banco de dados e serviços externos estão especificadas em [`ARQUITETURA.md`](ARQUITETURA.md).
- A equipe deverá formalizar os integrantes responsáveis pelo acompanhamento de deploys na Vercel, gestão de variáveis de ambiente, cópias de segurança e monitoramento de falhas.

## Pendências Operacionais

- Definir formalmente a classificação do ambiente hospedado na Vercel (produção/demonstração).
- Documentar o procedimento padrão de retorno à versão anterior (*rollback*) na Vercel.
- Consolidar a nomenclatura final das variáveis de ambiente entre `.env.example`, Vercel e GitHub Secrets.
- Validar a sincronização de esquemas entre o PostgreSQL local (Docker Compose) e o Supabase.
- Formalizar a política de backups, restauração e responsáveis operacionais da equipe.

## Histórico de revisão

- **2026-10-20:** Primeira versão do guia operacional do sistema.
- **2026-11-28:** Correção de sintaxe Markdown (`markdownlint`), alinhamento de segurança com **Argon2id** e JWT (`DADOS-PESSOAIS.md`) e atualização dos links internos para `ARQUITETURA.md` e `TESTES.md`.
