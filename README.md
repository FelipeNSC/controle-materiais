\# Controle de Materiais

Projeto da disciplina de Analíse e desenvolvimento de Sistemas da Universidade de Marília. Aplicação com front-end em Vite+

(Vanilla JavaScript) e API em Express.

\## Requisitos

\- Node.js 20.6 ou superior

\- pnpm

\## Como rodar

1\. Clone o repositório:

&#x20; ```bash

&#x20; git clone https://github.com/FelipeNSC/controle-materiais.git

&#x20; cd controle-materiais

&#x20; ```

2\. Instale as dependências:

&#x20; ```bash

&#x20; pnpm install

&#x20; ```

3\. Crie o arquivo `.env` a partir do modelo:

&#x20; ```bash

&#x20; cp .env.example .env

&#x20; ```

4\. Em um terminal, inicie a API:

&#x20; ```bash

&#x20; pnpm run api

&#x20; ```

5\. Em outro terminal, inicie o front-end:

&#x20; ```bash

&#x20; pnpm run dev

&#x20; ```

6\. Acesse http://localhost:5173

\## Rota disponível

\- `GET /api/health`: retorna o status da API

## Banco de dados

Requer MySQL 8.0.16 ou superior. Para criar o banco:

```bash
mysql -u root -p < database/schema.sql
```
