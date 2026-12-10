# AGENTS.md

## Sobre o projeto

**clone-tabnews-ia**: clone do [TabNews](https://tabnews.com.br) desenvolvido para o [curso.dev](https://curso.dev), implementado com a ajuda de agentes de IA.

## Stack

- Next.js com App Router
- React
- JavaScript (sem TypeScript)

## Comandos

- `npm run dev`: servidor de desenvolvimento
- `npm run build`: build de produção
- `npm start`: servidor de produção (depois do build)
- `npm run lint`: verifica o código com o ESLint
- `npm run format`: formata os arquivos com o Prettier
- `npm run format:check`: verifica a formatação sem alterar os arquivos
- `npm test`: sobe o banco, faz o build, sobe o servidor de produção, roda os testes com o Vitest e desliga o servidor no final
- `npm run services:up`, `npm run services:stop` e `npm run services:down`: sobem, param e removem o Postgres local no Docker (`infra/compose.yaml`, credenciais em `.env.development`)
- Hook de pre-commit (Husky + lint-staged): roda o ESLint e o Prettier nos arquivos staged; configurado em `.husky/pre-commit` e `.lintstagedrc.json`

## Convenções

- Idioma do projeto: português (pt-BR), inclusive nas mensagens de commit

## Testes

- Toda rota precisa de um teste E2E que acessa o servidor e o banco de dados de verdade, sem mocks.
- Os testes ficam em `tests/integration/`, espelhando o caminho da rota e com o método HTTP no nome do arquivo (por exemplo, `GET /api/v1/status` → `tests/integration/api/v1/status/get.test.js`).
- O endereço do servidor de testes vem de `inject("baseUrl")`, fornecido por `tests/global-setup.js`.
