import { describe, expect, it } from "vitest";

import { EmailProvider } from "../constants";
import { LogEmailSender, SesEmailSender, createSender } from "./index";

describe("createSender", () => {
  it("picks the sender for the configured provider", () => {
    expect(createSender({ provider: EmailProvider.LOG })).toBeInstanceOf(LogEmailSender);
    expect(
      createSender({ provider: EmailProvider.SES, from: "a@example.com", region: "ap-south-1" }),
    ).toBeInstanceOf(SesEmailSender);
  });
});
