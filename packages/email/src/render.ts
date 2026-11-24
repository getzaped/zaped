import { EMAIL_ERRORS, LAYOUT_SLOTS, TemplateFormat } from "./constants";
import type { TemplateSource, TemplateVariables } from "./types";

const PLACEHOLDER = /\{\{\{\s*(\w+)\s*\}\}\}|\{\{\s*(\w+)\s*\}\}/g;

export const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const identity = (value: string) => value;

export function fill(
  file: string,
  source: string,
  variables: TemplateVariables,
  escape: (value: string) => string,
) {
  return source.replace(PLACEHOLDER, (_match, raw?: string, escaped?: string) => {
    const key = (raw ?? escaped) as string;
    const value = variables[key];
    if (value === undefined) throw new Error(EMAIL_ERRORS.MISSING_VARIABLE(file, key));
    return raw ? value : escape(value);
  });
}

export const templateFile = (name: string, format: TemplateFormat) => `${name}.${format}`;

export type RendererOptions = {
  source: TemplateSource;
  layout?: string;
};

export function createRenderer({ source, layout }: RendererOptions) {
  const renderFile = (name: string, format: TemplateFormat, variables: TemplateVariables) => {
    const file = templateFile(name, format);
    return fill(
      file,
      source.read(file),
      variables,
      format === TemplateFormat.HTML ? escapeHtml : identity,
    );
  };

  return {
    render(name: string, subject: string, variables: TemplateVariables) {
      const body = renderFile(name, TemplateFormat.HTML, variables);
      const html = layout
        ? renderFile(layout, TemplateFormat.HTML, {
            [LAYOUT_SLOTS.SUBJECT]: subject,
            [LAYOUT_SLOTS.CONTENT]: body,
          })
        : body;
      const text = renderFile(name, TemplateFormat.TEXT, variables);
      return { html, text };
    },
  };
}
