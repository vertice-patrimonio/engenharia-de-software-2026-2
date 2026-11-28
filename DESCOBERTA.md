# Descoberta do problema

## Problema

Pessoas que possuem investimentos têm dificuldade para organizar e acompanhar de forma centralizada os ativos que compõem sua carteira. As informações costumam ficar dispersas entre corretoras, aplicativos e planilhas, dificultando a visualização da composição da carteira, do valor total investido, das movimentações realizadas e da evolução do patrimônio.

O problema identificado é a ausência de uma visão centralizada, simples e acessível para o investidor acompanhar seus ativos e suas operações ao longo do tempo.

## Partes interessadas

| Parte Interessada | Interesse no projeto | Poder de decisão | Contato |
| :--- | :--- | :--- | :--- |
| Usuário / Investidor | Organizar, registrar movimentações e acompanhar seus investimentos | Alto | Validação via entrevistas e demonstrações semanais |
| Equipe de desenvolvimento | Conceber, implementar, testar e implantar o sistema | Alto | Repositório oficial da equipe no GitHub |
| Professor da disciplina | Avaliar o processo, os artefatos e as entregas incrementais | Alto | Encontros da disciplina (UFT — ES 2026/2) |
| Provedores de dados de mercado (B3 / Brapi) | Fornecimento de cotações e metadados de ativos listados | Baixo | Documentação pública da API Brapi |

## Personas

### João, investidor iniciante

- **Contexto:** 22 anos, estudante universitário e estagiário, começou a investir recentemente com uma pequena parte da renda mensal.
- **Objetivo:** acompanhar seus investimentos e entender quanto seu dinheiro está rendendo sem precisar utilizar várias ferramentas diferentes.
- **Dificuldade atual:** possui pouco conhecimento sobre investimentos e tem dificuldade para acompanhar a rentabilidade e a distribuição dos seus ativos.
- **Condição de uso:** acessa a carteira principalmente pelo celular, geralmente no intervalo das aulas ou durante o deslocamento para a universidade.
- **O que ele não precisa:** ferramentas avançadas de análise técnica ou relatórios destinados a operadores profissionais.

### Mariana, investidora em crescimento

- **Contexto:** 28 anos, trabalha na área de tecnologia e investe parte da renda mensal em diferentes tipos de ativos, como ações, fundos imobiliários e renda fixa.
- **Objetivo:** centralizar seus investimentos e acompanhar a evolução do patrimônio, as movimentações e a rentabilidade da carteira.
- **Dificuldade atual:** utiliza planilhas e diferentes aplicativos para registrar e acompanhar seus investimentos, dificultando a visualização consolidada do desempenho da carteira.
- **Condição de uso:** acessa o sistema pelo celular durante o dia e pelo computador quando deseja analisar sua carteira com mais detalhes.
- **O que ela não precisa:** funcionalidades voltadas exclusivamente para iniciantes, como tutoriais básicos sobre o que são ações ou renda fixa.

## Fontes consultadas

- **D1 — Portal do Investidor (CVM).** “Passo 01: Identifique a sua situação atual”.
  Fonte utilizada para compreender a importância da organização e centralização das informações financeiras e dos investimentos.
  Disponível em: <https://www.gov.br/investidor/pt-br/investir/antes-de-investir/organize-a-sua-vida-financeira/passo-01-identifique-a-sua-situacao-atual>

- **D2 — Portal do Investidor (CVM).** “Como reduzir o risco?”.
  Fonte utilizada para compreender a importância da diversificação e da composição de uma carteira de investimentos.
  Disponível em: <https://www.gov.br/investidor/pt-br/investir/tipos-de-investimentos/etfs/como-reduzir-o-risco>

- **D3 — Comissão de Valores Mobiliários (CVM).** “Perfil e Comportamento dos Investidores 2024”.
  Pesquisa utilizada como referência sobre características e comportamentos dos investidores, incluindo aspectos relacionados à rentabilidade e à diversificação da carteira.
  Disponível em: <https://www.gov.br/investidor/pt-br/educacional/publicacoes-educacionais/pesquisas/relatorio-perfil-e-comportamento-do-investidor-2024.pdf>

- **D4 — Portal do Investidor (CVM).** “Entenda as características dos investimentos”.
  Fonte utilizada para compreender características dos diferentes tipos de investimentos, como risco, retorno e liquidez.
  Disponível em: <https://www.gov.br/investidor/pt-br/investir/antes-de-investir/entenda-as-caracteristicas-dos-investimentos>

- **D5 — Portal do Investidor (CVM).** “Entenda o suitability”.
  Fonte utilizada como referência para o conceito de perfil do investidor e perfil de risco.
  Disponível em: <https://www.gov.br/investidor/pt-br/investir/antes-de-investir/respeite-o-seu-perfil-de-investidor/entenda-o-suitability>

- **D6 — Portal do Investidor (CVM).** “Informação e comunicação”.
  Fonte utilizada para compreender a importância do registro e acompanhamento das operações e movimentações realizadas pelo investidor, incluindo extratos de movimentação e acompanhamento das transações.
  Disponível em: <https://www.gov.br/investidor/pt-br/investir/como-investir/como-funciona-a-bolsa/informacao-e-comunicacao>

## Necessidades levantadas

| ID | Necessidade | Parte | Fonte | Situação |
| :--- | :--- | :--- | :--- | :--- |
| N1 | Cadastrar e organizar ativos em uma única carteira | Investidor | D1 | Confirmada |
| N2 | Visualizar o valor total investido e a evolução do patrimônio | Investidor | D1, D3 | Confirmada |
| N3 | Acompanhar a rentabilidade e variação de preços dos investimentos | Investidor | D3, D4 | Confirmada |
| N4 | Consultar a distribuição da carteira por tipo de investimento | Investidor | D2, D3 | Confirmada |
| N5 | Registrar aportes e retiradas realizadas na carteira | Investidor | D6 | Confirmada |
| N6 | Visualizar o histórico das movimentações realizadas | Investidor | D6 | Confirmada |
| N7 | Receber informações claras e visuais sobre o desempenho da carteira | Investidor iniciante | D3, D4 | Confirmada |
| N8 | Acessar e gerenciar a carteira tanto pelo celular quanto pelo computador | Investidor | Personas (João e Mariana) | Confirmada |

## Escopo

### Cadastro de usuário

O sistema permitirá que novos usuários criem uma conta para utilizar a aplicação, coletando apenas os dados mínimos necessários para identificação e acesso (**nome, e-mail e senha**, sem exigência de CPF ou dados bancários sensíveis).

**Inclui:**

- Criação de uma conta com criação automática da carteira inicial do usuário;
- Cadastro das informações básicas de acesso (nome, e-mail e senha);
- Validação dos campos obrigatórios e unicidade do e-mail;
- Armazenamento seguro das credenciais (senha criptografada/hash);
- Identificação isolada do usuário dentro do sistema.

### Login e autenticação

O sistema permitirá que o usuário cadastrado acesse sua conta por meio de autenticação baseada em sessão.

**Inclui:**

- Tela de login com e-mail e senha;
- Verificação das credenciais;
- Controle de acesso autenticado às rotas do painel;
- Isolamento dos dados para impedir acesso à carteira de outros usuários;
- Encerramento de sessão (*logout*).

### Perfil do investidor

O usuário poderá consultar e gerenciar suas informações básicas de perfil dentro da aplicação.

**Inclui:**

- Visualização dos dados cadastrais do usuário;
- Alteração das informações permitidas do perfil.

### Criação e gerenciamento da carteira

Cada usuário possui sua carteira de investimentos vinculada à conta, funcionando como o espaço principal para organização dos ativos e visualização consolidada.

**Inclui:**

- Criação automática da carteira no cadastro do usuário;
- Acesso à carteira pelo usuário autenticado;
- Visualização consolidada dos ativos pertencentes à carteira.

### Cadastro, edição e remoção de ativos

O usuário poderá adicionar, editar e remover ativos da sua carteira (incluindo busca de ativos listados na B3), mantendo as posições sempre atualizadas.

**Inclui:**

- Adição de um novo ativo informando código/identificação, quantidade e valor/preço médio;
- Edição das informações de ativos já cadastrados sem necessidade de exclusão;
- Remoção de ativos da carteira com atualização imediata dos totais;
- Associação exclusiva do ativo à carteira do usuário autenticado.

### Registro e histórico de movimentações (Transações)

O usuário poderá registrar operações de aporte/compra e retirada/venda na sua carteira e consultar o extrato de movimentações.

**Inclui:**

- Registro de novas operações financeiras vinculadas aos ativos;
- Listagem cronológica do histórico de transações realizadas;
- Reflexo das movimentações na composição da carteira.

### Visualização da composição, total investido e cotações

O sistema apresentará um painel consolidado com o valor total investido, a distribuição por ativo/categoria e o acompanhamento de cotações de mercado.

**Inclui:**

- Cálculo e exibição do valor total investido na carteira;
- Visualização da composição e distribuição percentual dos ativos;
- Consulta de cotações atualizadas via integração com API de mercado (Brapi) com tratamento de indisponibilidade;
- Indicadores visuais de valorização ou desvalorização dos ativos.

### Priorização do escopo

As necessidades identificadas durante a descoberta são entregues de forma incremental:

#### Necessidades atendidas nas entregas atuais (MVP + Incrementos iniciais)

- **N1:** Cadastrar e organizar ativos em uma única carteira;
- **N2:** Visualizar o valor total investido e o patrimônio consolidado;
- **N3:** Acompanhar cotações e variação de valor dos ativos;
- **N4:** Consultar a distribuição da carteira;
- **N5 e N6:** Registrar aportes/retiradas e consultar o histórico de transações;
- **N7 e N8:** Interface clara, organizada e responsiva para acesso móvel e desktop.

#### Necessidades planejadas para evoluções futuras

- **N2 e N3 (avançado):** Gráficos históricos de rentabilidade comparada a índices de referência (CDI, Ibovespa) ao longo de múltiplos períodos;
- **N7 (avançado):** Alertas personalizados e relatórios analíticos avançados por perfil de *suitability*.

## Fora de escopo nesta versão

### Compra e venda real de ativos (Home Broker)

O sistema não realiza operações reais de compra ou venda na bolsa de valores. O usuário registra suas posições e movimentações para controle pessoal, sem envio de ordens ao mercado.

**Motivo da exclusão:** operar ordens reais exigiria credenciamento regulatório junto à CVM/B3 e integração transacional com corretoras, fugindo ao objetivo acadêmico e de gestão pessoal do projeto.

### Integração direta com contas de corretoras (Open Finance / B3 CEI)

O sistema não importa automaticamente saldos ou notas de corretagem diretamente de instituições financeiras. O registro é realizado pelo próprio usuário.

**Motivo da exclusão:** evitamos a coleta de credenciais bancárias ou CPF e a dependência de APIs privadas de corretoras, mantendo a privacidade e a viabilidade técnica no prazo da disciplina.

### Movimentação financeira real (custódia de dinheiro)

A aplicação não realiza depósitos, saques, transferências via PIX/TED ou pagamentos.

**Motivo da exclusão:** o sistema é uma ferramenta de acompanhamento de carteira, não uma instituição de pagamento ou conta digital.

### Consultoria ou recomendação financeira

O sistema não recomenda quais ativos o usuário deve comprar, vender ou manter.

**Motivo da exclusão:** o foco é organizar e exibir os dados da carteira do usuário, sem atuar como consultoria de investimentos.

### Negociação automática e análise técnica avançada

Não estão incluídos robôs de negociação automática, modelos de previsão de preços ou indicadores técnicos complexos.

**Motivo da exclusão:** ultrapassam o objetivo de organização patrimonial definido para o projeto.

### Aplicativo mobile nativo

Não serão desenvolvidas aplicações nativas separadas para Android e iOS; o acesso móvel é atendido via aplicação web responsiva.

**Motivo da exclusão:** manter uma única base de código web responsiva reduz o custo de manutenção e permite entregas semanais contínuas.

### Funcionalidades sociais e cálculo fiscal (IR)

Não há compartilhamento público de carteiras, rede social entre investidores nem apuração automatizada de Imposto de Renda (DARF).

**Motivo da exclusão:** o escopo prioriza o controle individual da carteira e regras fiscais exigem tratamento tributário complexo fora do objetivo atual.

## Produto mínimo viável (MVP)

O Produto Mínimo Viável (MVP) da Carteira de Investimentos (**VÉRTICE**) foi definido como uma fatia vertical funcional atravessando interface, regras de negócio e banco de dados, selecionada com base em **necessidade confirmada**, **risco técnico** e **demonstrabilidade**.

### Funcionalidades entregues na base do MVP

| ID | Funcionalidade | Descrição | Necessidades relacionadas |
| :--- | :--- | :--- | :--- |
| F1 | Cadastro e autenticação | Criar conta com nome, e-mail e senha (sem CPF) e acessar o painel de forma autenticada | N1, N8 |
| F2 | Cadastro de investimento | Registrar um ativo na carteira informando código, tipo, quantidade e valor investido | N1 |
| F3 | Visualização da carteira | Exibir os investimentos cadastrados em um painel consolidado | N1, N7 |
| F4 | Edição e exclusão de ativos | Alterar quantidades/valores ou remover um ativo cadastrado | N1 |
| F5 | Cálculo e composição da carteira | Apresentar o valor total investido, cotações e distribuição dos ativos | N2, N3, N4 |
| F6 | Registro e histórico de transações | Registrar aportes/retiradas e consultar o extrato de movimentações | N5, N6 |
| F7 | Persistência e interface responsiva | Armazenar os dados no Supabase e permitir uso fluido em celular e desktop | N1, N8 |

## Riscos iniciais

### R1

- **Risco:** A API externa (Brapi) utilizada para obter cotações dos ativos pode apresentar limite de requisições (*rate limit*) ou indisponibilidade temporária.
- **Probabilidade:** média
- **Impacto:** alto
- **Resposta:** mitigar
- **Ação e responsável:** implementar tratamento de erros, consulta sequencial e cache/fallback para não interromper o uso da carteira caso a API falhe; responsável: João Pedro.

### R2

- **Risco:** Dificuldades técnicas da equipe com a stack adotada (Next.js, TypeScript, Supabase e testes automatizados).
- **Probabilidade:** média
- **Impacto:** alto
- **Resposta:** mitigar
- **Ação e responsável:** estruturar o esquema do banco e protótipos funcionais nas primeiras iterações, com revisão cruzada em Pull Requests; responsável: Vitor Rodrigues.

### R3

- **Risco:** Mudanças nos requisitos ao longo do semestre podem gerar retrabalho ou aumentar o escopo.
- **Probabilidade:** média
- **Impacto:** médio
- **Resposta:** mitigar
- **Ação e responsável:** revisar o backlog semanalmente e registrar alterações de escopo de forma rastreável; responsável: Gustavo FS.

### R4

- **Risco:** Redução da disponibilidade dos integrantes em semanas de avaliações de outras disciplinas.
- **Probabilidade:** média
- **Impacto:** médio
- **Resposta:** aceitar
- **Ação e responsável:** repriorizar e redistribuir as tarefas do ciclo semanal durante o planejamento de segunda-feira; responsável: Gustavo Henrique.

### R5

- **Risco:** Acesso não autorizado aos dados das contas e investimentos dos usuários.
- **Probabilidade:** baixa a média
- **Impacto:** alto
- **Resposta:** mitigar
- **Ação e responsável:** aplicar validação de sessão no servidor, hash seguro de senhas, isolamento de consultas por usuário autenticado e análise estática com CodeQL; responsável: Vitor Gabriel.

## Histórico de revisão

- **2026-09-22:** Criação e primeira revisão do documento de descoberta do problema.
- **2026-11-28:** Alinhamento do escopo e do MVP com as funcionalidades implementadas (cotações via Brapi e histórico de transações), explicitação da não coleta de CPF no cadastro, correção da rastreabilidade da necessidade N8 e atualização da matriz de riscos.
