import { randomBytes } from "node:crypto";

import { call } from "@orpc/server";
import { closeDb, createDb } from "@zaped/db";
import { afterAll, describe, expect, it, vi } from "vitest";

import { Repository } from "../repositories/repository";
import { Service } from "../services/service";
import { calendarConnectionRoutes } from "./calendar-connection.routes";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const service = new Service(new Repository(db), {
  google: { clientId: "client-id", clientSecret: "secret", redirectUrl: "" },
  tokenKey: randomBytes(32).toString("base64"),
  calendarReturnUrl: "http://localhost:3001/settings",
  jobs: { systemDatabaseUrl: "postgres://localhost:1/never-connected" },
});
const routes = calendarConnectionRoutes(service.calendarConnection);

afterAll(async () => {
  await closeDb(db);
});

describe("calendarConnection.callback", () => {
  it("redirects with the location the service builds", async () => {
    const callbackLocation = vi
      .spyOn(service.calendarConnection, "callbackLocation")
      .mockResolvedValue("http://localhost:3001/settings?calendar=denied");

    const output = await call(
      routes.callback,
      { state: "state-1", error: "access_denied" },
      { context: { session: null } },
    );

    expect(callbackLocation).toHaveBeenCalledWith(undefined, {
      state: "state-1",
      error: "access_denied",
    });
    expect(output).toEqual({
      headers: { location: "http://localhost:3001/settings?calendar=denied" },
    });
  });

  it("redirects to the app's link", async () => {
    const location = "com.orblabs.zaped://integrations/google?state=state-1&code=code-1";
    vi.spyOn(service.calendarConnection, "callbackLocation").mockResolvedValue(location);

    const output = await call(
      routes.callback,
      { state: "state-1", code: "code-1" },
      { context: { session: null } },
    );

    expect(output).toEqual({ headers: { location } });
  });
});
