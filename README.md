<div align="center">

<img src="apps/web/public/logo.png" alt="zaped" width="96" height="96" />

# zaped

**Plan your days, tasks and calendar in one place.**

A day planner with tasks, lists and two-way Google Calendar sync, plus an AI assistant that turns plain language into plan changes.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)
![Hono](https://img.shields.io/badge/Hono-API-e36002?logo=hono&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169e1?logo=postgresql&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-workspace-f69220?logo=pnpm&logoColor=white)

[Features](#features) · [Architecture](#architecture) · [Getting started](#getting-started) · [Scripts](#scripts) · [Deployment](#deployment) · [Contributing](#contributing)

</div>

---

## Features

|                              |                                                                                                            |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 🗓️ **Planner**               | Three-column day planner with tasks, lists and a time grid. Drag tasks onto the calendar to schedule them. |
| 🔄 **Google Calendar sync**  | Two-way sync for events and RSVPs, driven by durable background workflows.                                 |
| ✨ **AI assistant**          | Describe a change in plain language and review the proposed plan before applying it.                       |
| 🔐 **Accounts**              | Email + password and Google sign-in, password reset by email, bearer tokens for mobile clients.            |
| ⚙️ **Settings & onboarding** | Per-account preferences and a guided first-run flow.                                                       |
| 📱 **Everywhere**            | Installable PWA, a Tauri desktop build and a versioned REST API (`/v1`) for native apps.                   |

## Architecture

```mermaid
flowchart LR
    subgraph Clients
        WEB["Web app<br/>React · TanStack Router · Vite"]
        DESK["Desktop<br/>Tauri"]
        NATIVE["Native apps<br/>OpenAPI client"]
    end

    subgraph Backend
        SERVER["API server<br/>Hono · oRPC · Better-Auth"]
        WORKER["Worker<br/>DBOS workflows"]
    end

    PG[("PostgreSQL<br/>app data + DBOS state")]
    GOOGLE["Google<br/>OAuth · Calendar API"]
    SES["AWS SES<br/>email"]
    FB["Firebase AI Logic"]

    WEB -- "/rpc" --> SERVER
    DESK -- "/rpc" --> SERVER
    NATIVE -- "/v1 + bearer" --> SERVER
    WEB --> FB
    SERVER --> PG
    WORKER --> PG
    SERVER -- "enqueue sync" --> WORKER
    WORKER <--> GOOGLE
    GOOGLE -- "push notifications" --> SERVER
    SERVER --> SES
```

| Layer   | Stack                                                                            |
| ------- | -------------------------------------------------------------------------------- |
| Web     | React, TanStack Router / Query / Form, Tailwind CSS v4, Base UI, Zustand, PWA    |
| Desktop | Tauri                                                                            |
| API     | Hono, oRPC (RPC + OpenAPI), Better-Auth, Zod                                     |
| Jobs    | DBOS durable workflows                                                           |
| Data    | PostgreSQL 18, Drizzle ORM                                                       |
| Email   | AWS SES v2                                                                       |
| AI      | Firebase AI Logic with App Check                                                 |
| Tooling | pnpm workspaces, Turborepo, Varlock, Oxlint, Oxfmt, Lefthook, commitlint, Vitest |
| Infra   | Docker, AWS (EC2, ECR, S3, CloudFront), Caddy, Terraform, GitHub Actions         |

### Repository layout

```text
zaped/
├── apps/
│   ├── web/        React web app, PWA and Tauri desktop shell   → :3001
│   ├── server/     Hono API: auth, /rpc, /v1 OpenAPI             → :3000
│   ├── worker/     DBOS worker for calendar sync workflows
│   └── docs/       Next.js documentation site                    → :4000
├── packages/
│   ├── api/        Routes, services, repositories, Google integration
│   ├── auth/       Better-Auth configuration
│   ├── db/         Drizzle schema and migrations
│   ├── email/      SES mailer
│   ├── jobs/       DBOS client used by the server
│   ├── ui/         Shared components and design tokens
│   └── config/     Shared TypeScript config
├── infra/
│   ├── terraform/  AWS resources (EC2, ECR, secrets, GitHub OIDC)
│   └── ec2/        Production compose, Caddy, deploy and backup scripts
└── docker-compose.yml   Local Postgres and full-stack containers
```

## Getting started

```mermaid
flowchart LR
    A["1 · Prerequisites"] --> B["2 · Install"] --> C["3 · Google OAuth"] --> D["4 · Env files"] --> E["5 · Database"] --> F["6 · Run"]
```

### 1. Prerequisites

| Tool                                                     | Version           | Needed for                               |
| -------------------------------------------------------- | ----------------- | ---------------------------------------- |
| [Node.js](https://nodejs.org)                            | 24+               | everything                               |
| [pnpm](https://pnpm.io)                                  | 12 (via Corepack) | package management                       |
| [Docker](https://www.docker.com)                         | recent            | local PostgreSQL                         |
| [Google Cloud project](https://console.cloud.google.com) | —                 | Google sign-in and Calendar sync         |
| AWS credentials with SES access                          | —                 | password reset emails (optional locally) |
| [Rust](https://www.rust-lang.org/tools/install)          | stable            | desktop build only                       |

```bash
corepack enable
```

### 2. Clone and install

```bash
git clone https://github.com/getzaped/zaped.git
cd zaped
pnpm install
```

`pnpm install` also installs the Git hooks and generates typed env modules from each app's `.env.schema`.

### 3. Create a Google OAuth client

1. In Google Cloud Console, enable the **Google Calendar API**.
2. Configure the OAuth consent screen and add yourself as a test user.
3. Create an **OAuth client ID** of type **Web application** with these authorized redirect URIs:

   ```text
   http://localhost:3000/api/auth/callback/google
   http://localhost:3000/v1/integrations/google/callback
   ```

   The first is for Google sign-in, the second for connecting a calendar.

4. Keep the client ID and secret for the next step.

### 4. Create the env files

Each app declares its variables in a committed `.env.schema`. Real values live in git-ignored `.env` files next to them.

Generate the two secrets first:

```bash
openssl rand -base64 32   # BETTER_AUTH_SECRET
openssl rand -base64 32   # CALENDAR_TOKEN_KEY (must be exactly 32 bytes, base64)
```

<details open>
<summary><b><code>apps/server/.env</code></b></summary>

```dotenv
BETTER_AUTH_SECRET=<generated secret>
BETTER_AUTH_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3001
DATABASE_URL=postgresql://postgres:password@localhost:5432/zaped
DBOS_SYSTEM_DATABASE_URL=postgresql://postgres:password@localhost:5432/zaped_dbos
GOOGLE_CLIENT_ID=<client id>
GOOGLE_CLIENT_SECRET=<client secret>
CALENDAR_TOKEN_KEY=<generated key>
```

</details>

<details open>
<summary><b><code>apps/worker/.env</code></b></summary>

```dotenv
DATABASE_URL=postgresql://postgres:password@localhost:5432/zaped
DBOS_SYSTEM_DATABASE_URL=postgresql://postgres:password@localhost:5432/zaped_dbos
BETTER_AUTH_URL=http://localhost:3000
CORS_ORIGIN=http://localhost:3001
GOOGLE_CLIENT_ID=<client id>
GOOGLE_CLIENT_SECRET=<client secret>
CALENDAR_TOKEN_KEY=<same key as the server>
```

</details>

<details open>
<summary><b><code>apps/web/.env</code></b></summary>

```dotenv
VITE_SERVER_URL=http://localhost:3000
```

</details>

> [!IMPORTANT]
> The server and worker must share the same `CALENDAR_TOKEN_KEY`. It encrypts stored Google tokens, so changing it later disconnects every linked calendar.

<details>
<summary><b>All variables</b></summary>

| Variable                                    | App            | Required | Description                                                                                         |
| ------------------------------------------- | -------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`                        | server         | ✅       | Session signing secret, at least 32 characters                                                      |
| `BETTER_AUTH_URL`                           | server, worker | ✅       | Public URL of the API server                                                                        |
| `CORS_ORIGIN`                               | server, worker | ✅       | Public URL of the web app                                                                           |
| `DATABASE_URL`                              | server, worker | ✅       | App database                                                                                        |
| `DBOS_SYSTEM_DATABASE_URL`                  | server, worker | ✅       | DBOS workflow state, created on first launch                                                        |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | server, worker | ✅       | Google OAuth client                                                                                 |
| `CALENDAR_TOKEN_KEY`                        | server, worker | ✅       | 32-byte base64 key for encrypting calendar tokens                                                   |
| `CALENDAR_WEBHOOK_BASE_URL`                 | worker         | —        | Public HTTPS URL Google can reach for push notifications                                            |
| `CALENDAR_APP_RETURN_URL`                   | server         | —        | Deep link native apps return to after connecting a calendar (default `zaped://integrations/google`) |
| `TRUST_PROXY`                               | server         | —        | Trust `X-Forwarded-*` headers behind a proxy (default `false`)                                      |
| `EMAIL_FROM`                                | server         | —        | Sender address for outgoing email                                                                   |
| `AWS_REGION`                                | server         | —        | SES region (default `ap-south-1`)                                                                   |
| `VITE_SERVER_URL`                           | web            | ✅       | API server URL used by the web app                                                                  |
| `VITE_FIREBASE_*`                           | web            | —        | Firebase project for the assistant; defaults are committed                                          |
| `VITE_FIREBASE_APPCHECK_DEBUG_TOKEN`        | web            | —        | App Check debug token for running the assistant on localhost                                        |

After editing a schema, regenerate the typed env modules with `pnpm env:generate`.

</details>

### 5. Start the database

```bash
pnpm db:start   # PostgreSQL 18 in Docker on :5432
pnpm db:push    # apply the Drizzle schema
```

### 6. Run everything

```bash
pnpm dev
```

| Service                 | URL                                  |
| ----------------------- | ------------------------------------ |
| Web app                 | <http://localhost:3001>              |
| API server              | <http://localhost:3000>              |
| API reference (OpenAPI) | <http://localhost:3000/v1>           |
| OpenAPI spec            | <http://localhost:3000/v1/spec.json> |
| Docs site               | <http://localhost:4000>              |
| Drizzle Studio          | `pnpm db:studio`                     |

Sign up at <http://localhost:3001/sign-up>, then connect Google Calendar from **Settings → Integrations**.

> [!NOTE]
> Password reset emails are sent through AWS SES. Locally they only go out when your shell has AWS credentials with SES access and `EMAIL_FROM` is a verified sender. Everything else works without AWS.

<details>
<summary><b>Run the whole stack in Docker instead</b></summary>

With the `.env` files from step 4 in place:

```bash
pnpm docker:up     # build and start postgres, server, worker and web
pnpm docker:logs   # follow logs
pnpm docker:down   # stop
```

The web app is served on <http://localhost:3001> and the API on <http://localhost:3000>.

</details>

<details>
<summary><b>Desktop app (Tauri)</b></summary>

Install Rust, then from `apps/web`:

```bash
pnpm desktop:dev     # run the desktop shell against the dev server
pnpm desktop:build   # produce a native bundle
```

</details>

## Scripts

Run from the repo root.

| Command                                          | What it does                                          |
| ------------------------------------------------ | ----------------------------------------------------- |
| `pnpm dev`                                       | Start every app in watch mode                         |
| `pnpm dev:web` · `dev:server` · `dev:worker`     | Start a single app                                    |
| `pnpm build`                                     | Build all apps and packages                           |
| `pnpm check-types`                               | Type-check the workspace                              |
| `pnpm test`                                      | Run the Vitest suites                                 |
| `pnpm check`                                     | Lint with Oxlint and format with Oxfmt                |
| `pnpm db:start` · `db:stop` · `db:down`          | Manage the local Postgres container                   |
| `pnpm db:push`                                   | Push the schema to the database                       |
| `pnpm db:generate` · `db:migrate`                | Generate and apply SQL migrations                     |
| `pnpm db:studio`                                 | Open Drizzle Studio                                   |
| `pnpm auth:generate`                             | Regenerate the Better-Auth schema into `packages/db`  |
| `pnpm env:generate`                              | Regenerate typed env modules from `.env.schema` files |
| `pnpm docker:up` · `docker:down` · `docker:logs` | Run the full stack in Docker                          |

## Deployment

```mermaid
flowchart LR
    PUSH["push to staging / main"] --> GHA{"GitHub Actions"}
    GHA -- "apps/web changed" --> S3["Build → S3"] --> CF["CloudFront invalidation"]
    GHA -- "server / worker / packages changed" --> ECR["Docker images → ECR"] --> EC2["EC2: compose pull + restart<br/>behind Caddy"]
```

- **Web** builds static assets, syncs them to S3 and invalidates CloudFront.
- **Server and worker** are built as images, pushed to ECR and rolled out on EC2 with `infra/ec2/deploy.sh`, behind Caddy for TLS.
- **Infrastructure** is defined in `infra/terraform`. Copy `terraform.tfvars.example` to `terraform.tfvars` and fill it in before `terraform apply`.
- Daily Postgres backups run on the instance through the `zaped-backup` systemd timer.

## Contributing

1. Branch from `staging`, the default branch.
2. Keep commits to one line in [Conventional Commits](https://www.conventionalcommits.org) style, e.g. `fix(planner): widen the time gutter`.
3. Lefthook runs Oxlint, Oxfmt and commitlint on every commit.
4. Open a pull request against `staging`.

## License

[MIT](LICENSE) © getzaped
