# zaped

This project was created with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack), a modern TypeScript stack that combines React, TanStack Router, Hono, ORPC, and more.

## Features

- **TypeScript** - For type safety and improved developer experience
- **TanStack Router** - File-based routing with full type safety
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **Shared UI package** - shadcn/ui primitives live in `packages/ui`
- **Hono** - Lightweight, performant server framework
- **oRPC** - End-to-end type-safe APIs with OpenAPI integration
- **Node.js** - Runtime environment
- **Drizzle** - TypeScript-first ORM
- **PostgreSQL** - Database engine
- **Authentication** - Better-Auth
- **Oxlint** - Oxlint + Oxfmt (linting & formatting)
- **PWA** - Progressive Web App support
- **Tauri** - Build native desktop applications
- **Turborepo** - Optimized monorepo build system

## Getting Started

First, install the dependencies:

```bash
pnpm install
```

## Database Setup

This project uses PostgreSQL with Drizzle ORM.

1. Make sure you have a PostgreSQL database set up.
2. Update your `apps/server/.env` file with your PostgreSQL connection details.

3. Apply the schema to your database:

```bash
pnpm run db:push
```

Then, run the development server:

```bash
pnpm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.
The API is running at [http://localhost:3000](http://localhost:3000).

## UI Customization

React web apps in this stack share shadcn/ui primitives through `packages/ui`.

- Change design tokens and global styles in `packages/ui/src/styles/globals.css`
- Update shared primitives in `packages/ui/src/components/*`
- Adjust shadcn aliases or style config in `packages/ui/components.json` and `apps/web/components.json`

### Add more shared components

Run this from the project root to add more primitives to the shared UI package:

```bash
npx shadcn@latest add accordion dialog popover sheet table -c packages/ui
```

Import shared components like this:

```tsx
import { Button } from "@zaped/ui/components/button";
```

### Add app-specific blocks

If you want to add app-specific blocks instead of shared primitives, run the shadcn CLI from `apps/web`.

## Environment Configuration

Each app owns its environment schema in `.env.schema`. Varlock generates `src/env.ts` during installation; run `pnpm run env:generate` after changing a schema. Commit schemas, and keep secrets in ignored env files or your deployment platform.

Import the generated `ENV` accessor in application code. Shared database and auth packages receive configuration or initialized clients from the application. See [Varlock's monorepo guide](https://varlock.dev/guides/monorepos/).

Bun's automatic env loading is disabled in `bunfig.toml`; the framework integration or server bootstrap loads Varlock. Node deployments must include Varlock and its dependencies alongside the app schema.

Run standalone Node/Bun tools that use Varlock from the owning app directory so they load that app's schema and env files. `env:generate` only generates TypeScript files; it does not initialize environment values in a subsequent command.

## Deployment

### Docker Compose

- Target: web + server
- Config: `docker-compose.yml` (app Dockerfiles live in `apps/*/Dockerfile`)
- Build images: pnpm run docker:build
- Start: pnpm run docker:up
- Logs: pnpm run docker:logs
- Stop: pnpm run docker:down

Environment variables are read from each app's `.env` file (baked into web builds for public variables) and overridden in `docker-compose.yml` for container networking.

For more details, see the guide on [Deploying with Docker Compose](https://www.better-t-stack.dev/docs/guides/docker).

### AWS EC2

The web app is static files in S3 served by CloudFront; the API runs on one EC2 instance where Caddy (HTTPS), server, worker and Postgres run with Docker Compose. Staging lives in the `zaped-staging` account in `ap-south-1`: the web at `https://staging.getzaped.com` and the API at `https://api.staging.getzaped.com`. Images live in ECR, config and secrets in SSM Parameter Store under `/zaped/`, and GitHub Actions deploys over SSM, so the instance has no SSH port open.

- Infrastructure: `infra/terraform` (staging was built by hand; Terraform is for production)
- Files on the instance: `infra/ec2` (copied to `/opt/zaped` on every deploy)
- Workflows: `.github/workflows/server.yml` builds the server and worker images and deploys them to the instance; `.github/workflows/web.yml` builds the web app, syncs it to the `WEB_BUCKET` bucket and invalidates the `WEB_DISTRIBUTION_ID` distribution. Both run on pushes to `main` or `staging` that touch their paths, or manually.

First-time setup:

1. Create a Google OAuth client with two redirect URIs: `https://<domain>/api/auth/callback/google` (sign-in) and `https://<domain>/v1/integrations/google/callback` (connecting a calendar).
2. In `infra/terraform`, copy `terraform.tfvars.example` to `terraform.tfvars` and fill it in.
3. `terraform init && terraform apply`
4. Point an `A` record for the domain at `terraform output public_ip`.
5. Copy the outputs into GitHub repository variables:
   `terraform output -json github_variables | jq -r 'to_entries[] | "\(.key)=\(.value)"' > vars.env && gh variable set -f vars.env && rm vars.env`
6. Run the `server` workflow, then the `web` workflow, from the Actions tab.

Terraform state is local and holds the generated secrets; keep `terraform.tfstate` safe and out of git.

Database changes ship as migrations: after changing the schema, run `pnpm run db:generate` and commit the new folder in `packages/db/src/migrations`. The server deploy applies pending migrations before restarting.

Values Terraform creates are changed in Terraform. Add other runtime config with `aws ssm put-parameter --name /zaped/app/<NAME> --value <value> --overwrite` (use `--type SecureString` for secrets), then rerun the `server` workflow.

Open a shell on the instance with `aws ssm start-session --target <instance-id>`.

## Mobile Clients

Native apps use two OpenAPI specs on the API's domain:

- Product API: `/v1/spec.json` (browsable at `/v1`). Every route except `health` and the Google callbacks requires `Authorization: Bearer <token>`.
- Auth API (Better-Auth): `/api/auth/open-api/generate-schema` (browsable at `/api/auth/reference`).

Signing in:

1. Get a session from one of:
   - Google: sign in natively and send the ID token to `POST /api/auth/sign-in/social` with `{ "provider": "google", "idToken": { "token": "<id token>" } }`. On Android, request the ID token with Credential Manager's `GetGoogleIdOption`, passing the server's web client ID as `serverClientId`.
   - Email: `POST /api/auth/sign-up/email` with `{ name, email, password }`, or `POST /api/auth/sign-in/email` with `{ email, password }`.
2. Store the `set-auth-token` response header in secure storage. It is the signed session token; the `token` field in the response body is not accepted as a bearer token.
3. Send `Authorization: Bearer <token>` on every request. `GET /api/auth/get-session` returns the current user.
4. There is no refresh token: a session lasts 7 days and extends itself while the app is used. A `401` with `WWW-Authenticate: Bearer` means the session has ended, so clear the token and sign in again.
5. Sign out with `POST /api/auth/sign-out` and the bearer header.

Send requests without `Origin` or `Sec-Fetch-*` headers, as native HTTP clients do. With those headers, Better-Auth treats the request as coming from a browser and checks its origin.

Connecting Google Calendar:

1. `POST /v1/calendar/connections` with `{ "client": "APP" }` returns `{ url }`.
2. Open the URL in Custom Tabs (Android) or `ASWebAuthenticationSession` (iOS, callback scheme `com.orblabs.zaped`).
3. After the consent screen, the server redirects to `com.orblabs.zaped://integrations/google` with Google's `state` and either `code` or `error`. The server's `CALENDAR_APP_RETURN_URL` sets this link.
4. Send those values to `POST /v1/calendar/connections/complete` as `{ state, code, error }` with the bearer header. The response is `{ result: "CONNECTED" | "DENIED" | "FAILED", connectionId? }`. A new connection syncs in the background, so poll `GET /v1/calendar/connections` until it has calendars.

On Android, register the link on the activity that handles the result:

```xml
<intent-filter>
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="com.orblabs.zaped" android:host="integrations" android:path="/google" />
</intent-filter>
```

The link carries nothing usable on its own: only the server holds the code verifier, and completing needs the bearer token of the user who started the connect.

## Git Hooks and Formatting

- Run checks: `pnpm run check`

## Project Structure

```
zaped/
├── apps/
│   ├── web/         # Frontend application (React + TanStack Router)
│   └── server/      # Backend API (Hono, ORPC)
├── packages/
│   ├── ui/          # Shared shadcn/ui components and styles
│   ├── api/         # API layer / business logic
│   ├── auth/        # Authentication configuration & logic
│   └── db/          # Database schema & queries
```

## Available Scripts

- `pnpm run dev`: Start all applications in development mode
- `pnpm run build`: Build all applications
- `pnpm run dev:web`: Start only the web application
- `pnpm run dev:server`: Start only the server
- `pnpm run check-types`: Check TypeScript types across all apps
- `pnpm run db:push`: Push schema changes to database
- `pnpm run db:generate`: Generate database client/types
- `pnpm run db:migrate`: Run database migrations
- `pnpm run db:studio`: Open database studio UI
- `pnpm run check`: Run Oxlint and Oxfmt
- `cd apps/web && pnpm run generate-pwa-assets`: Generate PWA assets
- `cd apps/web && pnpm run desktop:dev`: Start Tauri desktop app in development
- `cd apps/web && pnpm run desktop:build`: Build Tauri desktop app
- `pnpm run docker:build`: Build the Docker Compose images
- `pnpm run docker:up`: Build and start the Docker Compose stack
- `pnpm run docker:logs`: Tail logs from the Docker Compose stack
- `pnpm run docker:down`: Stop the Docker Compose stack

## Better Auth Schema Generation

After changing auth plugins or schema options, run `pnpm run auth:generate` from the project root. The script runs the Better Auth CLI through `varlock run` from the owning app directory, loading the auth instance from `src/services.ts`. Review the schema changes, then use your ORM's migration workflow to apply them.
