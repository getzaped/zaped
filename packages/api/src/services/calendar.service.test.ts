import { createDb } from "@zaped/db";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import { CalendarConnectionStatus, GOOGLE_CALENDAR } from "../constants/calendar";
import { Repository } from "../repositories/repository";
import { CalendarService } from "./calendar.service";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const repository = new Repository(db);
const service = new CalendarService(repository.calendarConnection);

const NOW = new Date("2026-11-20T00:00:00.000Z");

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

const account = (overrides = {}) => ({
  id: "account-1",
  userId: "user-1",
  providerId: "google",
  scope: ["openid", "email", ...GOOGLE_CALENDAR.SCOPES].join(","),
  idToken: `${encode({ alg: "RS256" })}.${encode({ email: "work@company.com" })}.signature`,
  ...overrides,
});

const connection = {
  id: "connection-1",
  accountId: "account-1",
  email: "work@company.com",
  status: CalendarConnectionStatus.ACTIVE,
  lastError: null,
  lastSyncedAt: null,
  createdAt: NOW,
  updatedAt: NOW,
  userId: "user-1",
};

let upsert: ReturnType<typeof spyOnUpsert>;

const spyOnUpsert = () =>
  vi.spyOn(repository.calendarConnection, "upsertForAccount").mockResolvedValue(connection);

beforeEach(() => {
  vi.restoreAllMocks();
  upsert = spyOnUpsert();
});

afterAll(async () => {
  await db.$client.end();
});

describe("CalendarService.connectAccount", () => {
  it("creates a connection for a google account with calendar access", async () => {
    expect(await service.connectAccount(account())).toBe(connection);
    expect(upsert).toHaveBeenCalledWith({
      userId: "user-1",
      accountId: "account-1",
      email: "work@company.com",
    });
  });

  it("accepts scopes separated by spaces", async () => {
    await service.connectAccount(account({ scope: GOOGLE_CALENDAR.SCOPES.join(" ") }));
    expect(upsert).toHaveBeenCalledOnce();
  });

  it.each([
    { name: "another provider", overrides: { providerId: "github" } },
    { name: "no scope", overrides: { scope: null } },
    { name: "sign-in scopes only", overrides: { scope: "openid,email,profile" } },
    {
      name: "only one calendar scope",
      overrides: { scope: GOOGLE_CALENDAR.SCOPES[0] },
    },
    { name: "no id token", overrides: { idToken: null } },
    { name: "an id token without an email", overrides: { idToken: "a.b.c" } },
  ])("ignores $name", async ({ overrides }) => {
    expect(await service.connectAccount(account(overrides))).toBeNull();
    expect(upsert).not.toHaveBeenCalled();
  });
});
