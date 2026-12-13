# MBI Frontend

Frontend for the **MBI** business-intelligence platform. It lets users connect to
databases, model schemas visually, build analyses (metrics/dimensions), configure
filters and permissions, and view the resulting BI tables.

This app talks to the MBI backend (the `mbi` Spring Boot project).

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI library | React 19 |
| Language | TypeScript |
| Components | Ant Design (antd 6) |
| Styling | Tailwind CSS 4 + custom CSS |
| Server state | TanStack React Query 5 |
| Client state | Zustand |
| Auth | next-auth (credentials + JWT) |
| HTTP | axios |
| Tests | Vitest |

## Requirements

- Node.js **>= 20.9** (developed on Node 22)
- npm (the project ships `package-lock.json`)

A `.nvmrc` is included. With [nvm](https://github.com/nvm-sh/nvm):

```bash
nvm use        # switches to the version in .nvmrc (installs it if missing)
nvm install    # first time only
```

## Getting started

```bash
npm install
cp .env.sample .env   # then adjust the values
npm run dev
```

Open http://localhost:3000.

## Development environments

There are two ways to run the stack locally. Compose files live in the backend
(`mbi`) repository; this repo only owns its own `Dockerfile`.

The `backend:*` / `stack:*` npm scripts below drive that Compose stack for you
(they `cd` into the backend checkout, `../mbi` by default — override with
`MBI_BACKEND_PATH`), so you don't have to switch directories.

### 1. Frontend on host, backend in Docker (recommended for frontend dev)

Best for day-to-day work: the frontend gets hot reload, the backend/database run
in containers.

```bash
npm run backend:up   # starts MySQL + backend on localhost:5000 (in ../mbi)
npm install
npm run dev          # frontend with hot reload
```

Point `.env` at the Docker backend:

```dotenv
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000/api/v1
BACKEND_URL=http://localhost:5000/api/v1
```

> If you run the backend from your IDE instead, it listens on **8081** by
> default - use `http://localhost:8081/api/v1` here. The URL must match wherever
> the backend is actually running.

Useful companions: `npm run backend:logs` (tail backend logs), `npm run backend:down`.

### 2. Full stack in Docker (integration testing)

Builds and runs backend + database + frontend together:

```bash
npm run stack:up     # docker compose -f docker-compose.yml -f docker-compose.frontend.yml up -d --build
```

Open http://localhost:3000. Stop with `npm run stack:down`. See the Docker
section below for build-arg details.

### Where Docker lives (recommended layout)

- **Backend repo (`mbi`)** owns orchestration: `docker-compose.yml` (MySQL + backend)
  and `docker-compose.frontend.yml` (adds the frontend). Both dev scenarios map to
  commands here.
- **Frontend repo (this one)** owns only its own image: `Dockerfile`, `.dockerignore`,
  and `.env.docker` (runtime env template the Compose file reads).
- "Backend only" still runs the backend — it just runs in Docker while the frontend
  runs on the host for hot reload. If the backend runs from your IDE instead, you
  can skip Docker entirely and just `npm run dev`.


## Environment variables

| Variable | Scope | Description |
|---|---|---|
| `NEXTAUTH_URL` | server | Base URL of this app (for next-auth callbacks) |
| `NEXTAUTH_SECRET` | server | Secret used to sign the next-auth session |
| `NEXT_AUTH_JWT_SECRET` | server | Secret used to sign the auth JWT |
| `NEXT_PUBLIC_BACKEND_URL` | client | Backend base URL used by the browser (inlined at build) |
| `BACKEND_URL` | server | Backend base URL used server-side (e.g. sign-in) |

> `NEXT_PUBLIC_*` values are embedded in the client bundle at build time.
> Secrets must never use the `NEXT_PUBLIC_` prefix.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | Run ESLint (flat config) |
| `npm test` | Run unit tests (Vitest) once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run backend:up` | Start backend + MySQL in Docker (from `../mbi`) |
| `npm run backend:down` | Stop the backend Docker stack |
| `npm run backend:logs` | Tail backend container logs |
| `npm run stack:up` | Build/run full stack (backend + frontend) in Docker |
| `npm run stack:down` | Stop the full Docker stack |

## Project structure

```
src/
├─ app/                 # App Router routes, layout, providers, error boundaries
│  ├─ analysis/         # Analysis list, add (wizard), view
│  ├─ tools/admin/      # Admin: users, groups, connections, permissions
│  └─ api/              # next-auth + session route handlers
├─ analysis/            # Analysis store (Zustand) + components
├─ wizard/              # Multi-step analysis creation wizard + store
├─ ERDEngine/           # Visual schema/relationship editor (SVG)
├─ components/          # Shared UI (layout, tables, custom widgets)
├─ hooks/controllers/   # React Query hooks per domain (analysis, user, ...)
├─ lib/                 # Types, helpers, auth config, theme
└─ services/            # axios client, request processor
```

## Docker

The image uses Next.js `standalone` output and runs as a non-root user.

### With the backend Compose stack (recommended)

The backend repo drives the frontend through `docker-compose.frontend.yml`
(service `front-end`), reading this repo's `.env.docker` as **runtime** env:

```bash
# from the mbi (backend) checkout
docker compose -f docker-compose.yml -f docker-compose.frontend.yml up -d --build
```

The frontend is served at http://localhost:3000 (`FRONTEND_LOCAL_PORT` overrides it).

> `NEXT_PUBLIC_BACKEND_URL` is inlined into the client bundle at **build** time.
> Because `env_file` only supplies runtime vars, it is passed as a build arg by
> the Compose file (default `http://127.0.0.1:5000/api/v1`). Everything else
> (`NEXTAUTH_SECRET`, `NEXT_AUTH_JWT_SECRET`, `BACKEND_URL`, `NEXTAUTH_URL`) is
> supplied at runtime and never baked into the image.

### Standalone

```bash
# NEXT_PUBLIC_* must be provided at build time
docker build \
  --build-arg NEXT_PUBLIC_BACKEND_URL=http://localhost:5000/api/v1 \
  -t mbi-frontend .

docker run -p 3000:3000 \
  -e NEXTAUTH_SECRET=... \
  -e NEXT_AUTH_JWT_SECRET=... \
  -e NEXTAUTH_URL=http://localhost:3000 \
  -e BACKEND_URL=http://host.docker.internal:5000/api/v1 \
  mbi-frontend
```

`HOSTNAME` and `PORT` default to `0.0.0.0` and `3000` and can be overridden.

## Testing

Unit tests live next to the code under `__tests__` folders and cover pure helpers
(SQL builder, safe navigation) and the Zustand stores.

```bash
npm test
```
