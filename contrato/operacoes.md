# Contrato da API — Vértice Patrimônio

Este documento especifica os endpoints HTTP/JSON expostos pelos *Route Handlers* do Next.js (`/api/*`), incluindo métodos, autenticação, corpos de requisição, exemplos e códigos de resposta.

## Convenções Gerais

- **Base URL (Produção):** `https://engenharia-de-software-2026-2.vercel.app/api`
- **Formato de troca:** `application/json`
- **Autenticação:** Cookie `HTTP-only` (`token` JWT assinado), enviado automaticamente pelo navegador nas rotas protegidas.
- **Privacidade:** O sistema não solicita nem trafega CPF ou documentos pessoais; o usuário é identificado exclusivamente por `id` (UUID) e `email`.

### Códigos de Status Padrão

| Código | Significado | Quando ocorre |
| :--- | :--- | :--- |
| `200 OK` | Sucesso | Consulta, atualização ou remoção concluída com êxito |
| `201 Created` | Criado | Cadastro de usuário, investimento ou operação concluído |
| `400 Bad Request` | Requisição inválida | Campos obrigatórios ausentes ou formato JSON inválido |
| `401 Unauthorized` | Não autenticado | Cookie de sessão ausente, expirado ou inválido |
| `404 Not Found` | Não encontrado | Recurso inexistente ou pertencente a outro usuário |
| `409 Conflict` | Conflito | Tentativa de cadastro com e-mail já utilizado |
| `422 Unprocessable Entity` | Erro de regra de domínio | Valores numéricos inválidos (ex.: quantidade ou valor $\le 0$) |
| `500 Internal Server Error` | Erro interno | Falha inesperada de comunicação com o banco de dados |

---

## 1. Autenticação e Usuário

### `POST /api/auth/cadastro`

Cria uma nova conta de usuário (coletando apenas nome, e-mail e senha) e inicializa automaticamente sua carteira de investimentos.

- **Autenticação:** Pública.
- **Corpo da requisição (Exemplo):**

```json
{
  "nome": "João Silva",
  "email": "joao.silva@email.com",
  "senha": "SenhaForte@2026"
}
