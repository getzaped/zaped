import { randomBytes } from "node:crypto";

import { call } from "@orpc/server";
import { closeDb, createDb } from "@zaped/db";
import { afterAll, describe, expect, it, vi } from "vitest";

import { CalendarNotificationOutcome } from "../constants/calendar";
import { Repository } from "../repositories/repository";
import { Service } from "../services/service";
import { calendarChannelRoutes } from "./calendar-channel.routes";

const db = createDb({ DATABASE_URL: "postgres://localhost:1/never-connected" });
const service = new Service(new Repository(db), {
  google: { clientId: "client-id", clientSecret: "secret", redirectUrl: "" },
  tokenKey: randomBytes(32).toString("base64"),
  calendarReturnUrl: "http://localhost:3001/settings",
  jobs: { systemDatabaseUrl: "postgres://localhost:1/never-connected" },
});
const routes = calendarChannelRoutes(service.calendarChannel);

afterAll(async () => {
  await closeDb(db);
});

describe("calendarChannel.notify", () => {
  it("passes google's channel headers to the service and answers with nothing", async () => {
    const handle = vi
      .spyOn(service.calendarChannel, "handleNotification")
      .mockResolvedValue(CalendarNotificationOutcome.QUEUED);
    const result = await call(
      routes.notify,
      {
        headers: {
          "x-goog-channel-id": "channel-1",
          "x-goog-channel-token": "token-1",
          "x-goog-resource-state": "exists",
        },
      },
      { context: { session: null } },
    );
    expect(result).toEqual({});
    expect(handle).toHaveBeenCalledWith({
      channelId: "channel-1",
      token: "token-1",
      state: "exists",
    });
  });
});
