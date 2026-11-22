import { randomBytes } from "node:crypto";

import { OpenAPIGenerator } from "@orpc/openapi";
import { isProcedure } from "@orpc/server";
import { ZodToJsonSchemaConverter } from "@orpc/zod/zod4";
import { closeDb, createDb } from "@zaped/db";
import { afterAll, describe, expect, it } from "vitest";

import { Repository } from "../repositories/repository";
import { Service } from "../services/service";
import { createRouter } from "./routes";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const router = createRouter(
  new Service(new Repository(db), {
    google: { clientId: "client-id", clientSecret: "secret", redirectUrl: "" },
    tokenKey: randomBytes(32).toString("base64"),
    calendarReturnUrl: "http://localhost:3001/settings",
    jobs: { systemDatabaseUrl: "postgres://localhost:1/never-connected" },
  }),
);

type ProcedureEntry = { name: string; method?: string; path?: string; output: boolean };

const generator = new OpenAPIGenerator({ schemaConverters: [new ZodToJsonSchemaConverter()] });

const procedures = (node: object, prefix: string[] = []): ProcedureEntry[] =>
  Object.entries(node).flatMap(([key, value]) => {
    const name = [...prefix, key].join(".");
    if (!isProcedure(value)) return procedures(value, [...prefix, key]);
    const { route, outputSchema } = value["~orpc"];
    return [{ name, method: route.method, path: route.path, output: outputSchema !== undefined }];
  });

afterAll(async () => {
  await closeDb(db);
});

describe("rest contract", () => {
  const all = procedures(router);

  it("gives every procedure a method, a path and an output schema", () => {
    const missing = all.filter(({ method, path, output }) => !method || !path || !output);
    expect(missing).toEqual([]);
  });

  it("keeps every method and path unique and documented", async () => {
    const spec = await generator.generate(router);
    const operations = Object.entries(spec.paths ?? {}).flatMap(([path, item]) =>
      Object.keys(item ?? {}).map((method) => `${method.toUpperCase()} ${path}`),
    );
    expect(operations).toHaveLength(all.length);
  });

  it("marks only the intended routes as public", async () => {
    const spec = await generator.generate(router);
    const open = Object.values(spec.paths ?? {})
      .flatMap((item) => [item?.get, item?.put, item?.post, item?.patch, item?.delete])
      .filter((operation) => operation?.security !== undefined)
      .map((operation) => operation?.operationId)
      .sort();
    expect(open).toEqual(["calendarChannel.notify", "calendarConnection.callback", "healthCheck"]);
  });
});
