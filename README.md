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

## Getting started

```bash
# 1. install dependencies
npm install

# 2. create your local env file and fill in the values
cp .env.sample .env

# 3. run the dev server
npm run dev
```

Open http://localhost:3000.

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

```bash
# NEXT_PUBLIC_* must be provided at build time
docker build \
  --build-arg NEXT_PUBLIC_BACKEND_URL=http://localhost:5000/api/v1 \
  -t mbi-frontend .

# Secrets/URLs are provided at runtime (never baked into the image)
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
