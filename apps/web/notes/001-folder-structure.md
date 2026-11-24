# 001 — Folder structure

React 19 + Vite + TanStack Router SPA (also ships as a PWA and a Tauri desktop app via `src-tauri/`).

## Structure

```
src/
  main.tsx          # mounts the router
  config/env.ts     # varlock-generated from .env.schema (gitignored; `pnpm env:generate`)
  constants/        # app-wide constants derived from config (SERVER_URL, RPC_URL, AUTH_URL…)
  styles/index.css  # global styles (imports @zaped/ui globals)
  app/              # app shell: router setup, root layout, header
  routes/           # TanStack file routes (config only)
  modules/<name>/   # one folder per product area
    components/  hooks/  lib/  pages/  styles/
    index.ts        # the module's public API
  shared/           # cross-module components and libs (orpc client, loader, theme…)
```

## Rules

- **Routes are config only.** A route file holds the path, `beforeLoad`, `head` and a component reference. All UI lives in `modules/*/pages`.
- **Import modules through their `index.ts`.** `routes/` and `app/` import from `@/modules/<name>`, never from a module's internals.
- **Modules don't import each other.** A module may import `@/shared/*`, `@/config/*`, `@/constants/*` and `@zaped/ui/*`. Code that two modules need goes in `shared/`.
- **`shared/` stays leaf-level.** It never imports from `modules/`, `app/` or `routes/`.
- **Naming:** files are kebab-case and components use named exports.

## Styling

Use Tailwind classes by default. When a module needs plain CSS, put it in `modules/<name>/styles/<name>.css` and import it from that module's page or component. To use `@apply` or theme tokens in that file, start it with:

```css
@reference "@/styles/index.css";
```

## Adding a module

1. Create `src/modules/<name>/` with `pages/<name>-page.tsx` and an `index.ts` that exports the page.
2. Add a route file in `src/routes/` that points `component` at the page.
3. Add `components/`, `hooks/`, `lib/` and `styles/` only when the module needs them.

Shared shadcn primitives go in `packages/ui` (see the root `README.md`). The app-level shadcn aliases in `components.json` point to `@/shared/*`.
