import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { EMAIL_ERRORS } from "./constants";
import type { TemplateSource } from "./types";

export type FileSourceOptions = {
  cache?: boolean;
};

export function createFileSource(
  directory: string,
  options: FileSourceOptions = {},
): TemplateSource {
  const cache = new Map<string, string>();

  return {
    read(file) {
      const cached = cache.get(file);
      if (cached !== undefined) return cached;
      const path = join(directory, file);
      if (!existsSync(path)) throw new Error(EMAIL_ERRORS.MISSING_TEMPLATE(path));
      const contents = readFileSync(path, "utf8");
      if (options.cache) cache.set(file, contents);
      return contents;
    },
  };
}

export function createMemorySource(files: Record<string, string>): TemplateSource {
  return {
    read(file) {
      const contents = files[file];
      if (contents === undefined) throw new Error(EMAIL_ERRORS.MISSING_TEMPLATE(file));
      return contents;
    },
  };
}
