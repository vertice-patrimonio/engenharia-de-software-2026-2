# Dados Pessoais — Vértice Patrimônio

## 1. Objetivo

Este documento apresenta o inventário dos dados pessoais envolvidos no desenvolvimento e operação do sistema **Vértice — Carteira de Investimentos**, elaborado na disciplina de Engenharia de Software da Universidade Federal do Tocantins (UFT — 2026/2).

O objetivo é identificar os dados coletados, suas finalidades, formas de armazenamento, mecanismos técnicos de proteção e políticas de retenção e exclusão adotadas pela equipe.

## 2. Situação atual

A aplicação encontra-se implantada em ambiente de produção na Vercel (`https://engenharia-de-software-2026-2.vercel.app/`) com persistência em banco de dados PostgreSQL (Supabase).

Os fluxos de cadastro, autenticação, gerenciamento de carteira, ativos e histórico de operações estão integrados entre interface e APIs:

- **Autenticação e sessão:** senhas protegidas por hash criptográfico **Argon2id** e sessões baseadas em tokens **JWT** armazenados em cookies `HTTP-only`.
- **Minimização de dados:** o formulário de cadastro e o modelo de dados coletam exclusivamente **nome, e-mail e senha**, sem exigência de CPF, telefone obrigatório ou dados bancários.
- **Verificação automatizada:** a esteira de integração contínua (GitHub Actions) executa testes unitários/integração (Jest), testes ponta a ponta (Playwright) e análise estática de segurança (CodeQL).

## 3. Inventário de dados pessoais

| Dado | Finalidade | Armazenamento | Situação |
| :--- | :--- | :--- | :--- |
| Nome | Identificação do usuário na interface | PostgreSQL — tabela `usuarios` | Implementado e integrado |
| E-mail | Identificação única e autenticação | PostgreSQL — tabela `usuarios` | Implementado e integrado |
| Senha | Autenticação segura da conta | Hash Argon2id na tabela `usuarios` | Proteção implementada e integrada |
| Perfil de investidor | Caracterizar o perfil de risco do usuário (opcional) | PostgreSQL — tabela `usuarios` | Implementado no modelo |
| Dados da carteira e investimentos | Organizar posições e ativos informados pelo usuário | PostgreSQL — tabelas `carteiras` e `investimentos` | Implementado e integrado |
| Histórico de operações | Registrar aportes e retiradas informados pelo usuário | PostgreSQL — tabela `operacoes` | Implementado e integrado |

Os dados associados às carteiras e operações são tratados como informações pessoais por estarem vinculados a um usuário identificável.

**Nota sobre o CPF:** O CPF não integra o modelo de persistência, as APIs nem as interfaces de cadastro ou perfil. A equipe decidiu formalmente pela não coleta desse documento para reduzir riscos de privacidade e cumprir o princípio de minimização de dados.

## 4. Armazenamento e proteção

- **Banco de dados e consultas:** O sistema utiliza PostgreSQL (Supabase) com camada de acesso via biblioteca `pg` e consultas SQL parametrizadas para prevenir injeção de SQL.
- **Proteção de credenciais:** As senhas são processadas com o algoritmo **Argon2id** antes da gravação no banco; nenhuma senha em texto plano é armazenada ou registrada em logs.
- **Gestão de sessão:** A autenticação utiliza tokens JWT assinados, trafegados em cookies configurados como `HTTP-only`, com atributo `SameSite=Lax` e flag `Secure` habilitada em produção.
- **Gestão de segredos:** Chaves de assinatura JWT, credenciais do banco de dados e tokens de APIs externas (Brapi) são gerenciados exclusivamente via variáveis de ambiente na Vercel e *Secrets* criptografados no GitHub Actions, sem exposição no repositório.
- **Análise estática de segurança:** O repositório conta com verificação automatizada via **CodeQL** a cada Pull Request e merge na branch principal.

## 5. Controle de acesso

- **Autenticação obrigatória:** Todas as rotas de API e páginas internas referentes a perfil, carteiras, investimentos e operações exigem sessão autenticada válida, retornando HTTP `401` em requisições não autorizadas.
- **Isolamento por usuário:** As consultas e mutações no banco de dados filtram estritamente pelo identificador do usuário extraído do token de sessão no servidor, impedindo acesso horizontal a dados de terceiros.
- **Endpoints de diagnóstico:** Rotas internas de diagnóstico (como `/api/db-check`) devem permanecer restritas ou desabilitadas em ambiente público de produção para evitar exposição de metadados de infraestrutura.

## 6. Retenção e exclusão

- **Período de retenção:** Os dados cadastrais e registros da carteira permanecem armazenados enquanto a conta estiver ativa durante o ciclo letivo da disciplina (UFT — ES 2026/2).
- **Integridade e exclusão em cascata:** O esquema relacional possui chaves estrangeiras com exclusão em cascata (`ON DELETE CASCADE`), garantindo que a remoção de um usuário elimine integralmente sua carteira, ativos e histórico de operações vinculados.
- **Encerramento do ambiente:** Ao final do período de avaliação acadêmica, os dados de teste em ambiente de demonstração poderão ser expurgados de forma definitiva.

## 7. Questões de privacidade avaliadas (Capítulo 13)

- [x] **Remoção do CPF:** Confirmada a desnecessidade do CPF; campo removido das interfaces, documentação e persistência.
- [x] **Definição de dados mínimos obrigatórios:** Definidos apenas nome, e-mail e senha para criação de conta.
- [x] **Integração das interfaces com autenticação segura:** Formulários de cadastro e login integrados às APIs com Argon2id e cookies `HTTP-only`.
- [x] **Definição de retenção e exclusão:** Retenção vinculada ao ciclo ativo da conta na disciplina e exclusão relacional em cascata definida no banco.
- [ ] **Auditoria contínua de rotas de diagnóstico:** Garantir que endpoints auxiliares de verificação de infraestrutura não exponham detalhes técnicos em produção.
- [ ] **Fluxo self-service de exclusão de conta na interface:** Disponibilizar botão dedicado na tela de perfil para que o próprio usuário execute a exclusão imediata de sua conta.

## 8. Considerações finais

O **Vértice — Carteira de Investimentos** aplica boas práticas de segurança e privacidade desde a concepção (*Privacy by Design*), incluindo minimização de coleta de dados (sem CPF), hash Argon2id, cookies `HTTP-only`, isolamento de sessão e análise estática via CodeQL.

Embora o sistema seja um projeto acadêmico e não substitua uma auditoria jurídica formal de conformidade integral com a Lei Geral de Proteção de Dados (LGPD), este inventário é mantido sincronizado com o código-fonte e com os documentos `DESCOBERTA.md` e `REQUISITOS.md`.

## Histórico de revisão

- **2026-11-18:** Criação do inventário inicial de dados pessoais e levantamento de pendências do Capítulo 13.
- **2026-11-28:** Atualização do estado de integração e deploy na Vercel, registro oficial da remoção do CPF das interfaces e documentação, definição das regras de retenção/exclusão e atualização da checklist de privacidade.
