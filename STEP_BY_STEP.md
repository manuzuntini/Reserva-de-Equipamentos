# Passo a passo

1. **MariaDB**
   - Execute o script `db/model_mariadb.sql` (cria DB e tabelas).

2. **Backend (server)**
   - `cp .env.example .env` e atualize credenciais.
   - `npm install`
   - `npm run dev` → `http://localhost:5174`

3. **Frontend (frontend)**
   - `npm install`
   - `npm run dev` → `http://localhost:5173` (proxy para `/api`)

4. **Uso**
   - Em **CRUD** crie/edite/remova equipamentos.
   - Em **Listagem** filtre e alterne status rapidamente.
   - Dados ficam no **MariaDB**; o **localStorage** mantém cache e fallback.
