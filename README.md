# Reserva de Equipamentos

**Matéria:** Frameworks Modernos para Desenvolvimento de Sistemas
**Professor:** Ivan Luiz Pedroso Pires
**Alunos:** Paulo Henrique dos Santos; Emanuelle Anjolin Zuntini

Sistema SPA para cadastro e reserva de equipamentos, desenvolvido em **Vue 3 + Vuetify 3** com roteamento via **vue-router**, persistência **localStorage** (modo offline) e opção de backend **Node/Express + MariaDB** (modo full‑stack).

> **Trabalho (T2) – Frameworks Modernos para Desenvolvimento de Sistemas**
> Demonstra: `v-for`, `v-if/else`, `v-bind`, `v-on`, `v-model`, 3+ rotas, CRUD e persistência.

---

## Guia rápido (ordem obrigatória)

1. **Banco de dados** ➜ criar schema e tabelas.
2. **Servidor (API Express)** ➜ configurar `.env`, instalar dependências e subir o backend.
3. **Frontend (Vite)** ➜ instalar dependências e rodar o app apontando para a API.

> **Observação importante:** Este projeto **não possui modo somente frontend**. O backend e o banco **são obrigatórios** para o app funcionar.

---

## Sumário

* [Como rodar – Full‑stack (Banco → Server → Frontend)](#como-rodar--full-stack-banco--server--frontend)
* [Stack](#stack)
* [Pré‑requisitos](#pré-requisitos)
* [Estrutura de Pastas](#estrutura-de-pastas)
* [Scripts](#scripts)
* [Configuração de ambiente](#configuração-de-ambiente)
* [Endpoints da API](#endpoints-da-api)
* [Modelo de Dados](#modelo-de-dados)
* [Persistência e Sincronização](#persistência-e-sincronização)
* [Critérios do T2 (checklist)](#critérios-do-t2-checklist)
* [Dúvidas comuns (FAQ)](#dúvidas-comuns-faq)

---

## Como rodar – Full‑stack (Banco → Server → Frontend)

> Use estes passos quando quiser a API + banco funcionando junto com o app.

### 1) Banco de dados (MariaDB/MySQL)

1. Inicie seu servidor MariaDB/MySQL.
2. Crie o schema e as tabelas:

   ```sql
   -- no cliente mysql/mariadb, a partir da raiz do projeto
   SOURCE db/model_mariadb.sql;
   ```

### 2) Servidor (API Express)

1. Configurar variáveis de ambiente:

   ```bash
   cd server
   cp .env.example .env
   # edite .env com suas credenciais
   ```

   Exemplo de `.env`:

   ```
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=senha
   DB_NAME=reserva_equipamentos
   PORT=5174
   ```
2. Instalar dependências e iniciar a API:

   ```bash
   npm install
   npm start
   ```

   A API responderá em `http://localhost:5174`.

### 3) Frontend (Vite)

1. Em outro terminal, suba o frontend com proxy para `/api`:

   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```
2. Acesse `http://localhost:5173`.

---

## Stack

**Frontend**

* Vue 3 (Vite)
* Vuetify 3
* vue-router

**Backend (opcional)**

* Node.js + Express
* MariaDB/MySQL

---

## Pré‑requisitos

* **Node.js** 18+ e **npm** (ou pnpm/yarn)
* **MariaDB/MySQL** (apenas para o modo full‑stack)

---

## Estrutura de Pastas

```
reserva-equipamentos/
├─ frontend/
│  ├─ src/
│  │  ├─ api/              # http.js (config axios/fetch) e equipments.js
│  │  ├─ composables/      # useStore.js (cache local + fallback)
│  │  ├─ pages/            # EquipmentList.vue, EquipmentCrud.vue, Sobre.vue
│  │  ├─ components/       # EquipmentForm.vue, EquipmentCard.vue, StatusChip.vue ...
│  │  └─ router/           # index.js (rotas nomeadas)
│  ├─ index.html
│  └─ vite.config.js       # proxy /api → servidor backend
├─ server/
│  ├─ index.js             # API Express (equipments/reservations)
│  ├─ db.js                # conexão com MariaDB
│  └─ .env.example         # variáveis de ambiente (copiar para .env)
└─ db/
   ├─ model_mariadb.sql    # schema e objetos (índices e view)
   └─ seed_equipamento_uuid.sql  # 30 equipamentos (opcional)
```

---

## Scripts

**Frontend (`/frontend`)**

* `npm run dev` — inicia Vite em dev (porta **5173**)
* `npm run build` — build de produção
* `npm run preview` — pré‑visualiza o build

**Backend (`/server`)**

* `npm start` — inicia API Express (porta **5174** por padrão)

---

## Configuração de ambiente

**Backend (`server/.env`)**

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=senha
DB_NAME=reserva_equipamentos
PORT=5174
```

**Frontend (`frontend/.env` – opcional)**

```
# Quando não definido, o app usa "/api" (via proxy do Vite)
VITE_API_URL=
```

---

## Endpoints da API

**Equipamentos**

* `GET    /api/equipments` — lista equipamentos
* `POST   /api/equipments` — cria equipamento
* `PUT    /api/equipments/:id` — atualiza equipamento
* `DELETE /api/equipments/:id` — remove equipamento
* `PATCH  /api/equipments/:id/toggle` — alterna status (disponível/reservado)

**Reservas**

* `GET    /api/reservations` — lista reservas
* `POST   /api/reservations` — cria reserva (valida conflito)
* `PATCH  /api/reservations/:id/close` — encerra reserva

> **Regra de conflito**: não permite sobreposição de intervalos para o mesmo equipamento (NOT `(end <= startNew OR start >= endNew)`).

---

## Modelo de Dados

**Equipment**

```ts
id: string      // uuid
name: string
kind: string    // categoria/tipo
notes?: string
status: 'disponivel' | 'reservado'
```

**Reservation**

```ts
id: string
equipmentId: string
user: string
start: string   // ISO
end: string     // ISO
status: 'reservado' | 'disponivel'
```

---

## Persistência e Sincronização

* Persistência **no banco MariaDB/MySQL via API Express**.
* O frontend **não** grava em `localStorage` como fonte de dados; depende da API para criar/atualizar/listar.
* Em caso de erro da API, o app exibe feedback ao usuário (snackbar/toast) e não mantém dados localmente.



