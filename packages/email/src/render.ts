import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

import { EMAIL_ERRORS, EMAIL_LAYOUT, TEMPLATE_PACKAGE_PATH } from "./constants";

const require = createRequire(import.meta.url);
const cache = new Map<string, string>();

const PLACEHOLDER = /\{\{\{\s*(\w+)\s*\}\}\}|\{\{\s*(\w+)\s*\}\}/g;

export const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function loadTemplate(file: string) {
  const cached = cache.get(file);
  if (cached !== undefined) return cached;
  const source = readFileSync(require.resolve(`${TEMPLATE_PACKAGE_PATH}/${file}`), "utf8");
  cache.set(file, source);
  return source;
}

export function fill(
  name: string,
  source: string,
  variables: Record<string, string>,
  escape: (value: string) => string,
) {
  return source.replace(PLACEHOLDER, (_match, raw?: string, escaped?: string) => {
    const key = (raw ?? escaped) as string;
    const value = variables[key];
    if (value === undefined) throw new Error(EMAIL_ERRORS.MISSING_VARIABLE(name, key));
    return raw ? value : escape(value);
  });
}

export function renderTemplate(name: string, subject: string, variables: Record<string, string>) {
  const content = fill(name, loadTemplate(`${name}.html`), variables, escapeHtml);
  const html = fill(
    EMAIL_LAYOUT,
    loadTemplate(`${EMAIL_LAYOUT}.html`),
    { subject, content },
    escapeHtml,
  );
  const text = fill(name, loadTemplate(`${name}.txt`), variables, (value) => value);
  return { html, text };
}
