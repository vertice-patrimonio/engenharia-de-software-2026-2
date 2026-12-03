# Projeto

## Modelo de domínio

O diagrama de domínio detalha a estrutura conceitual do sistema e suas interações fundamentais.
Arquivo do diagrama: [Modelo de domínio](diagrams/dominio.mmd).

| Classe | Origem no REQUISITOS.md | Observação |
| :--- | :--- | :--- |
| Investidor (Usuário) | Glossário, HU-01, UC-01 | Ator principal do sistema. Identificado por nome e e-mail (sem CPF) e sem vínculos sociais com outras contas, mantendo a carteira estritamente privada (restrição RE-06). |
| Perfil do Investidor | Escopo (Descoberta), Distribuição de Responsabilidades | Armazena as preferências e o perfil de risco do investidor para caracterizar seu acompanhamento na plataforma. |
| Carteira de Investimento | Glossário, HU-02, UC-02 | Espaço principal para organizar os ativos pertencentes ao usuário. É a entidade agregadora responsável por consolidar o valor total investido (Patrimônio) e sua composição. |
| Ativo (Investimento) | Glossário, HU-01, HU-03, UC-01 | Representa cada investimento cadastrado pelo usuário em sua carteira, contendo identificação/código, tipo, quantidade e valor investido. |
| Operação (Movimentação) | Glossário, HU-06, UC-05 | Registra os aportes/compras e retiradas/vendas informados pelo usuário ao longo do tempo para composição do histórico da carteira. |

---

## Modelo de dados

O modelo de dados relacional (PostgreSQL/Supabase) reflete o domínio central da aplicação: `usuarios`, `carteiras`, `investimentos` e `operacoes`.
Arquivo do diagrama: [Modelo de dados](diagrams/dados.mmd).

1. **Estratégia de identidade e privacidade:** Utilizamos chave artificial (`UUID` ou ID sequencial) como chave primária em todas as tabelas. A única chave natural com restrição `UNIQUE` no cadastro do usuário é o **e-mail**, garantindo unicidade de contas sem coleta de CPF ou documentos pessoais.
2. **Relacionamentos:** Cada usuário possui uma carteira de investimentos vinculada (`1:1`), e cada carteira pode conter múltiplos ativos e operações registradas (`1:N`), com integridade referencial e exclusão em cascata (`ON DELETE CASCADE`) na remoção da conta.
3. **Armazenamento de ativos:** A tabela de investimentos armazena identificação do ativo, tipo de investimento, quantidade e valor associado.
4. **Apagamento lógico (Soft Delete):** Adotamos apagamento lógico por meio de coluna de status/ativo na entidade de investimentos. Ao remover um ativo (`HU-04`), o registro é inativado em vez de excluído fisicamente, preservando a integridade referencial com o histórico de operações.

---

## Comportamento

Os diagramas de comportamento mapeiam as interações do usuário com o sistema, rastreados diretamente aos Casos de Uso (UC) definidos em `REQUISITOS.md`.

### 1. Sequência de Cadastro de Investimento

Arquivo do diagrama: [Sequência de Cadastro de Investimento](diagrams/sequencia-cadastrar-investimento.mmd).

- **1.1.** Reflete o fluxo do **UC-01**.
- **1.2.** Ilustra o fluxo principal: o investidor autenticado informa os dados (ativo, tipo, quantidade e valor), o servidor valida as informações, associa o investimento à carteira do usuário e persiste os dados no banco, retornando confirmação.
- **1.3.** Prevê os fluxos alternativos de rejeição por campos obrigatórios ausentes (**A1**) ou valores numéricos inválidos (**A2**).

### 2. Sequência de Visualização da Carteira

Arquivo do diagrama: [Sequência de Visualização da Carteira](diagrams/sequencia-visualizar-carteira.mmd).

- **2.1.** Reflete o fluxo do **UC-02**.
- **2.2.** Detalha como o sistema consulta os investimentos ativos do usuário autenticado, busca cotações atualizadas quando disponíveis, calcula o valor total investido e a distribuição percentual da carteira e devolve os dados consolidados para a interface.
- **2.3.** Inclui o tratamento do fluxo alternativo de carteira vazia (**A1**) e de indisponibilidade da API externa (**A2**).

### 3. Máquina de Estados do Ativo

Arquivo do diagrama: [Máquina de Estados do Ativo](diagrams/estados-investimento.mmd).

- **3.1.** Mapeia o ciclo de vida de um ativo no sistema: desde o cadastro inicial (**Ativo**), passando por atualizações de quantidade/valor (**Editado**), até a exclusão pelo usuário, transitando para o estado **Removido/Inativo** conforme a regra de apagamento lógico.

---

## Distribuição de responsabilidades

| Parte | Sabe | Faz |
| :--- | :--- | :--- |
| Usuário (Investidor) | Nome, e-mail, credenciais de acesso e perfil | Fornece os dados mínimos de cadastro (sem CPF), autentica-se e gerencia sua carteira e movimentações |
| Perfil do investidor | Preferências e perfil de risco cadastrados | Permite visualizar e atualizar as informações do perfil do usuário |
| Carteira de investimento | Usuário proprietário, ativos ativos, operações e valores consolidados | Organiza os ativos, calcula o valor total investido, apresenta a composição percentual e consolida o painel |
| Ativo (Investimento) | Identificação, tipo, quantidade, valor investido e status | Mantém os dados do investimento e permite cadastro, edição e inativação |
| Operação (Movimentação) | Tipo (aporte/retirada), ativo, quantidade, valor e data | Registra cada movimentação financeira e compõe o extrato cronológico da carteira |

---

## Decisões de projeto

| ID | Decisão | Motivo | Consequência aceita |
| :--- | :--- | :--- | :--- |
| D-01 | Adoção de apagamento lógico (*Soft Delete*) para ativos | Mitigar perda acidental e preservar integridade referencial com o histórico de operações | Necessidade de aplicar filtro padrão (`ativo = true`) nas consultas de posição atual |
| D-02 | Cálculo consolidado de patrimônio e composição no servidor | Manter regras de agregação centralizadas e consistentes entre desktop e mobile | Requer nova consulta/reprocessamento a cada adição, edição ou remoção de ativo |
| D-03 | Integração isolada com API externa de cotações (Brapi) e *fallback* local | Mitigar risco R1 (limite de requisições ou indisponibilidade da API externa) | O sistema permanece totalmente funcional exibindo os valores cadastrados mesmo se a API externa falhar |
| D-04 | Minimização de cadastro (apenas nome, e-mail e senha, sem CPF) | Reduzir superfície de exposição de dados pessoais (Capítulo 13 / LGPD) | Identificação única do usuário baseada exclusivamente no e-mail autenticado |

---

## Protótipo

As telas do fluxo principal e os estados de validação/recusa podem ser consultados em:

- **Pasta do protótipo:** [Visualizar protótipos](prototipo/)
- **Aplicação publicada em produção:** <https://engenharia-de-software-2026-2.vercel.app/>

---

## Conferência cruzada

- **2026-09-15:** Conduzida pela equipe de desenvolvimento. Verificada a consistência entre Descoberta, Requisitos e Projeto, incluindo a entidade Perfil do Investidor e a resiliência da API de cotações.
- **2026-11-28:** Segunda conferência cruzada entre `PROJETO.md`, `REQUISITOS.md`, `DADOS-PESSOAIS.md` e o esquema do banco de dados, confirmando a inclusão da entidade `Operação`, a formalização da decisão `D-04` (ausência de CPF) e o alinhamento com a aplicação publicada na Vercel.

---

## Histórico de revisão

- **2026-09-21:** Correção e alinhamento de coerência entre Descoberta, Requisitos e Projeto.
- **2026-11-20:** Correção dos caminhos e inclusão de links para os diagramas de domínio, dados e comportamento, além do protótipo do sistema.
- **2026-11-28:** Inclusão da entidade Operação no modelo conceitual/dados, registro da decisão D-04 (minimização de dados sem CPF), atualização da decisão D-03 e limpeza de formatação.
