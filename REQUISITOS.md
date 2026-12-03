# Requisitos

## Glossário do domínio

| Termo | Definição | Fonte |
| :--- | :--- | :--- |
| Carteira de investimento | Espaço principal para organizar os ativos pertencentes ao usuário | Descoberta do problema |
| Ativo | Investimento cadastrado pelo usuário em sua carteira (ações, FIIs, renda fixa, etc.) | Descoberta do problema |
| Valor investido | Valor financeiro associado ao investimento cadastrado na carteira | Descoberta do problema |
| Valor total investido | Soma dos valores investidos nos ativos cadastrados na carteira | N2 |
| Composição da carteira | Forma como os diferentes investimentos estão distribuídos percentualmente na carteira | N4 |
| Rentabilidade | Variação do valor de um investimento ou da carteira ao longo do tempo | N3 |
| Aporte | Valor ou quantidade adicionada pelo usuário aos seus investimentos | N5 |
| Retirada | Valor ou quantidade resgatada/vendida pelo usuário de seus investimentos | N5 |
| Patrimônio | Valor total associado aos investimentos do usuário, considerando cotações e posições registradas | N2 |
| Movimentação (Transação) | Operação registrada pelo usuário que altera as posições ou valores da carteira, como aporte ou retirada | N5 e N6 |

---

## Backlog ordenado

| Ordem | Item | Origem | MoSCoW | Risco | Depende de |
| ---: | :--- | :--- | :--- | :--- | :--- |
| 1 | Cadastrar usuário (nome, e-mail e senha, sem CPF) | Escopo (F1) | Obrigatório | Baixo | — |
| 2 | Realizar login e controle de sessão no sistema | Escopo (F1) | Obrigatório | Médio | Item 1 |
| 3 | Cadastrar um investimento na carteira | N1 (F2) | Obrigatório | Médio | Item 2 |
| 4 | Visualizar os investimentos cadastrados | N1 (F3) | Obrigatório | Baixo | Item 3 |
| 5 | Editar um investimento cadastrado | N1 (F4) | Deveria ter | Baixo | Item 3 |
| 6 | Remover um investimento cadastrado | N1 (F4) | Deveria ter | Baixo | Item 3 |
| 7 | Visualizar o valor total investido e cotações (Brapi) | N2, N3 (F5) | Obrigatório | Médio | Item 3 |
| 8 | Visualizar composição e distribuição da carteira | N4 (F5) | Deveria ter | Médio | Item 3 |
| 9 | Registrar aportes/retiradas e consultar histórico de transações | N5, N6 (F6) | Deveria ter | Médio | Item 3 |

### Backlog futuro

Os seguintes itens foram identificados durante a descoberta e permanecem planejados para evoluções futuras do produto:

| Item | Origem | Prioridade |
| :--- | :--- | :--- |
| Acompanhar evolução histórica com gráficos comparativos (CDI / Ibovespa) | N2, N3 | Futuro |
| Exportar relatórios consolidados da carteira | N7 | Futuro |
| Alertas personalizados de variação de ativos | N7 | Futuro |

---

## Histórias de usuário e critérios de aceitação

### HU-01: Cadastro de novo investimento

Como investidor João, quero registrar um novo investimento informando o ativo, tipo, quantidade e valor, para organizar meus investimentos em uma única carteira. [Origem: N1, confirmada em D1]

#### CA-01.1: Cadastro com sucesso

- **Dado** que o usuário está autenticado e na tela da carteira.
- **Quando** ele preenche os campos obrigatórios (identificação/código do ativo, tipo, quantidade e valor) e submete o formulário.
- **Então** o sistema deve registrar o ativo, exibi-lo na listagem da carteira e apresentar feedback de confirmação.

#### CA-01.2: Tentativa de cadastro com dados incompletos ou inválidos

- **Dado** que o usuário está no formulário de cadastro de ativo.
- **Quando** ele tenta submeter o formulário com campos obrigatórios em branco ou valores numéricos inválidos (zero ou negativos).
- **Então** o sistema não deve salvar o investimento e deve exibir uma mensagem de erro indicando os campos inválidos.

### HU-02: Consulta do patrimônio e cotações

Como investidor João, quero consultar o valor financeiro total dos meus investimentos somados e suas cotações atualizadas, para acompanhar o tamanho do meu patrimônio de forma centralizada. [Origem: N2, N3, confirmada em D1, D3]

#### CA-02.1: Cálculo e exibição do patrimônio

- **Dado** que o usuário possui ativos em sua carteira.
- **Quando** ele visualiza o painel principal.
- **Então** o sistema deve calcular a soma do valor de todos os ativos e exibir esse montante consolidado.

#### CA-02.2: Atualização após remoção

- **Dado** que o usuário está visualizando o painel principal com o valor total calculado.
- **Quando** ele remove um ativo da carteira.
- **Então** o sistema deve subtrair o valor do ativo removido e atualizar o total imediatamente.

#### CA-02.3: Resiliência na consulta de cotações externas

- **Dado** que o sistema consulta cotações de ativos via API externa (Brapi).
- **Quando** a API externa estiver indisponível ou atingir limite de requisições.
- **Então** o sistema deve tratar a falha graciosamente sem bloquear o acesso à carteira nem quebrar a exibição dos dados salvos.

### HU-03: Edição de informações do ativo

Como investidor João, quero alterar as informações de um ativo já cadastrado, para corrigir erros de digitação ou atualizar a quantidade/valor investido sem precisar excluí-lo. [Origem: N1, F4]

#### CA-03.1: Edição com sucesso

- **Dado** que o usuário seleciona um ativo cadastrado para edição.
- **Quando** ele altera a quantidade ou o valor para dados válidos e confirma.
- **Então** o sistema deve salvar as novas informações e atualizar os dados exibidos na carteira.

#### CA-03.2: Edição com dados inválidos

- **Dado** que o usuário está editando um ativo.
- **Quando** ele informa um valor ou quantidade inválidos.
- **Então** o sistema não deve salvar a alteração e deve informar o erro ao usuário.

### HU-04: Exclusão de um ativo

Como investidor João, quero remover um ativo da minha carteira, para manter meu controle organizado caso eu não possua mais aquele investimento. [Origem: N1, F4]

#### CA-04.1: Exclusão com confirmação

- **Dado** que o usuário seleciona a opção de excluir um ativo.
- **Quando** ele confirma a exclusão.
- **Então** o ativo deve ser removido do banco de dados e desaparecer da listagem da carteira.

#### CA-04.2: Cancelamento da exclusão

- **Dado** que o usuário seleciona a opção de excluir um ativo.
- **Quando** ele cancela a operação.
- **Então** o sistema não deve remover o ativo e deve mantê-lo na carteira.

### HU-05: Visualização da composição da carteira

Como investidor Mariana, quero visualizar como meus investimentos estão distribuídos na carteira, para compreender a composição e diversificação dos meus ativos. [Origem: N4, confirmada em D2, D3]

#### CA-05.1: Visualização da composição

- **Dado** que o usuário possui investimentos cadastrados.
- **Quando** ele acessa o painel da carteira.
- **Então** o sistema deve apresentar os ativos, tipos, quantidades, valores e participação percentual de forma organizada.

#### CA-05.2: Atualização da composição

- **Dado** que o usuário possui investimentos cadastrados.
- **Quando** ele adiciona, edita ou remove um ativo.
- **Então** o sistema deve recalcular e atualizar a distribuição apresentada na carteira.

### HU-06: Registro e histórico de movimentações

Como investidor Mariana, quero registrar aportes e retiradas e consultar o histórico de transações, para acompanhar todas as movimentações realizadas na minha carteira. [Origem: N5, N6, confirmada em D6]

#### CA-06.1: Registro de movimentação com sucesso

- **Dado** que o usuário está autenticado na seção de transações/movimentações.
- **Quando** ele informa o tipo de operação (aporte/compra ou retirada/venda), o ativo, a quantidade e o valor, e confirma.
- **Então** o sistema deve salvar a transação e exibi-la no histórico de movimentações.

#### CA-06.2: Consulta do histórico cronológico

- **Dado** que o usuário possui movimentações registradas.
- **Quando** ele acessa a tela de transações.
- **Então** o sistema deve listar as operações registradas pertencentes exclusivamente à sua conta.

---

## Casos de uso

### UC-01 — Cadastrar investimento

- **Ator principal:** Investidor
- **Fluxo principal:**
  1. O investidor acessa sua carteira autenticada.
  2. Seleciona a opção de cadastrar investimento.
  3. Informa o ativo (código/nome), tipo de investimento, quantidade e valor investido.
  4. O sistema valida os dados informados.
  5. O sistema associa o investimento à carteira do usuário autenticado.
  6. O sistema persiste os dados no banco e exibe o investimento cadastrado.
- **Fluxos alternativos:**
  - **A1 — Dados obrigatórios não preenchidos:** o sistema informa quais campos precisam ser preenchidos e não realiza o cadastro.
  - **A2 — Dados inválidos:** o sistema informa o erro (ex.: quantidade ou valor $\le 0$) e solicita a correção.
  - **A3 — Falha no armazenamento:** o sistema exibe mensagem amigável informando que não foi possível concluir o cadastro.

### UC-02 — Visualizar carteira e cotações

- **Ator principal:** Investidor
- **Fluxo principal:**
  1. O investidor acessa o painel principal da sua carteira.
  2. O sistema consulta os investimentos cadastrados do usuário autenticado.
  3. O sistema consulta cotações atualizadas (quando aplicável) e calcula o valor total e a composição.
  4. O sistema apresenta os ativos, quantidades, valores e distribuição da carteira.
- **Fluxos alternativos:**
  - **A1 — Carteira vazia:** o sistema informa que ainda não existem investimentos cadastrados e orienta o primeiro cadastro.
  - **A2 — Indisponibilidade da API de cotações:** o sistema exibe os dados cadastrados localmente sem interromper a visualização.

### UC-03 — Editar investimento

- **Ator principal:** Investidor
- **Fluxo principal:**
  1. O investidor acessa sua carteira e seleciona um investimento cadastrado.
  2. Seleciona a opção de edição e altera as informações permitidas.
  3. O sistema valida os dados e salva as alterações no banco.
  4. O sistema atualiza as informações e os totais da carteira.
- **Fluxos alternativos:**
  - **A1 — Dados inválidos:** o sistema informa o erro e solicita a correção.
  - **A2 — Falha no armazenamento:** o sistema informa que não foi possível concluir a alteração.

### UC-04 — Remover investimento

- **Ator principal:** Investidor
- **Fluxo principal:**
  1. O investidor seleciona um investimento cadastrado e aciona a opção de remoção.
  2. O sistema solicita confirmação da operação.
  3. O investidor confirma a exclusão.
  4. O sistema remove o investimento e atualiza a carteira e o valor total investido.
- **Fluxo alternativo:**
  - **A1 — Operação cancelada:** o usuário cancela a confirmação e o investimento permanece na carteira.

### UC-05 — Registrar e consultar movimentações

- **Ator principal:** Investidor
- **Fluxo principal:**
  1. O investidor acessa a área de transações da carteira.
  2. Informa os dados da nova movimentação (tipo, ativo, quantidade e valor) e submete.
  3. O sistema valida os dados, registra a movimentação vinculada ao usuário e atualiza o histórico.
- **Fluxo alternativo:**
  - **A1 — Dados inválidos:** o sistema rejeita a movimentação e exibe orientação de correção.

---

## Requisitos não funcionais

- **RNF-01 — Stack Tecnológica e Arquitetura:** A aplicação deve ser construída com Next.js (App Router), TypeScript e PostgreSQL via Supabase, com hospedagem em nuvem na Vercel. *(Como verificar: inspeção do repositório e documento de arquitetura).*
- **RNF-02 — Segurança, Autenticação e Isolamento de Dados:** O sistema deve exigir autenticação por e-mail e senha (com hash criptográfico de senha) e garantir isolamento estrito para que cada usuário acesse apenas sua própria carteira e transações. *(Como verificar: testes automatizados de tentativa de acesso não autenticado e acesso cruzado entre contas).*
- **RNF-03 — Minimização de Dados Pessoais (Privacidade):** O cadastro deve coletar exclusivamente nome, e-mail e senha, sendo proibida a coleta de CPF, RG ou credenciais bancárias. *(Como verificar: inspeção do formulário de cadastro, esquema do banco de dados e arquivo `DADOS-PESSOAIS.md`).*
- **RNF-04 — Desempenho:** O painel da carteira deve carregar os dados e calcular os totais em tempo aceitável de até 3 segundos (pretendido inferior a 1 segundo para operações locais no banco). *(Como verificar: testes E2E no Playwright e monitoramento de requisições).*
- **RNF-05 — Disponibilidade:** A aplicação hospedada na Vercel deve permanecer acessível durante o período de operação e avaliação da disciplina, com disponibilidade alvo de 99%. *(Como verificar: verificação periódica da URL de produção e logs de deploy).*
- **RNF-06 — Usabilidade e Responsividade:** A interface deve adaptar-se adequadamente a telas de smartphones (a partir de 360px de largura) e desktops sem perda de funcionalidade. *(Como verificar: testes de viewport mobile e desktop no Playwright).*

---

## Restrições e regras de negócio

- **RE-01 — Ausência de Compra e Venda Real de Ativos:** O sistema não realizará operações reais de compra ou venda nem enviará ordens de negociação ao mercado. [Origem: D1, Fora de escopo]
- **RE-02 — Ausência de Integração Direta com Corretoras:** Não haverá importação automática de dados de contas de corretoras ou instituições financeiras; o registro de posições é realizado pelo usuário. [Origem: D1, Fora de escopo]
- **RE-03 — Proibição de Movimentação Financeira Real:** A aplicação não permitirá depósitos, saques, transferências, pagamentos ou custódia de recursos financeiros reais. [Origem: D1, Fora de escopo]
- **RE-04 — Ausência de Consultoria ou Recomendação Financeira:** O sistema não fornecerá indicações ou recomendações personalizadas sobre compra, venda ou manutenção de investimentos. [Origem: D1, Fora de escopo]
- **RE-05 — Aplicação Web Responsiva Única:** Não serão desenvolvidos aplicativos nativos (Android/iOS) separados; o acesso móvel é atendido pela aplicação Web responsiva. [Origem: D1, Fora de escopo]
- **RE-06 — Privacidade Individual da Carteira:** A carteira é estritamente privada, sem compartilhamento público ou recursos de rede social entre investidores. [Origem: D1, Fora de escopo]
- **RE-07 — Minimização de Cadastro (Sem CPF):** O identificador único do usuário na aplicação é o seu e-mail cadastrado, dispensando CPF. [Origem: Decisão de privacidade da equipe]

---

## Validações realizadas

### V1 — 2026-09-01, revisão de requisitos iniciais com perfil de investidor iniciante

| Achado | Efeito | Item alterado |
| :--- | :--- | :--- |
| Necessidade de visualizar rapidamente o total investido e a divisão por tipo de ativo na tela inicial | Priorização do cálculo consolidado e da distribuição da carteira no painel principal | HU-02, HU-05 |

### V2 — 2026-11-28, revisão de privacidade e alinhamento com a implementação

| Achado | Efeito | Item alterado |
| :--- | :--- | :--- |
| Coleta de CPF desnecessária para o propósito acadêmico e de controle pessoal da carteira | Remoção definitiva do campo CPF do cadastro, documentação e modelagem | RNF-03, RE-07, Privacidade (Cap. 13) |
| Funcionalidades de histórico de transações e cotações via API externa já implementadas no produto | Atualização do backlog ordenado, inclusão da HU-06 e do UC-05 | Backlog, HU-02, HU-06, UC-05 |

---

## Decisões de privacidade — Capítulo 13

Avaliação das questões levantadas durante a especificação, vinculadas ao inventário documentado em `DADOS-PESSOAIS.md`:

- [x] **Confirmar se o CPF é realmente necessário para o cadastro de usuários:** **Não é necessário.** A equipe decidiu remover o CPF do escopo; o cadastro exige apenas nome, e-mail e senha.
- [x] **Definir quais dados pessoais serão obrigatórios e quais serão opcionais:** Apenas **nome, e-mail e senha** são obrigatórios para criação de conta; não há coleta de documentos ou dados bancários.
- [x] **Definir o período de retenção dos dados pessoais:** Os dados permanecem armazenados enquanto a conta estiver ativa durante o ciclo letivo da disciplina (2026/2), podendo ser excluídos mediante solicitação ou encerramento do ambiente de demonstração.
- [x] **Estabelecer um procedimento para exclusão de contas e dados pessoais:** A exclusão da conta remove em cascata a carteira, os ativos e as transações vinculadas ao usuário no banco de dados.
- [x] **Validar as regras de acesso às informações privadas dos usuários:** Todas as consultas no servidor filtram estritamente pelo identificador do usuário autenticado na sessão.
- [x] **Revisar as informações de segurança e privacidade apresentadas nas interfaces:** Telas de login e cadastro exibem apenas os campos estritamente necessários e mensagens claras de erro sem exposição de dados sensíveis.

---

## Histórico de revisão

- **2026-09-14:** Linha de base do Marco 1.
- **2026-11-18:** Inclusão das questões pendentes de privacidade referentes ao Capítulo 13.
- **2026-11-28:** Resolução das questões de privacidade com remoção formal do CPF (`RNF-03` e `RE-07`), alinhamento do backlog e histórias de usuário (`HU-06` / `UC-05`) com as funcionalidades implementadas e preenchimento do registro de validações.
