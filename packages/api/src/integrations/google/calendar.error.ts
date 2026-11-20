import z from "zod";

import { GOOGLE_CALENDAR, GOOGLE_OAUTH, GoogleCalendarErrorReason } from "../../constants/calendar";

const failedResponse = z.object({
  response: z.object({ status: z.number(), data: z.unknown() }),
});

const errorBody = z.object({
  error: z.object({ errors: z.array(z.object({ reason: z.string() })) }),
});

const oauthErrorBody = z.object({ error: z.string() });

const rateLimitReasons: readonly string[] = GOOGLE_CALENDAR.RATE_LIMIT_REASONS;

export class GoogleCalendarError extends Error {
  constructor(
    readonly reason: GoogleCalendarErrorReason,
    readonly status: number | null,
    options: ErrorOptions,
  ) {
    super(`Google Calendar request failed: ${reason}`, options);
    this.name = "GoogleCalendarError";
  }
}

const reasonOf = (status: number, data: unknown) => {
  const body = errorBody.safeParse(data);
  const reasons = body.success ? body.data.error.errors.map((item) => item.reason) : [];
  if (status === 401) return GoogleCalendarErrorReason.UNAUTHORIZED;
  if (status === 400 && oauthErrorBody.safeParse(data).data?.error === GOOGLE_OAUTH.INVALID_GRANT) {
    return GoogleCalendarErrorReason.UNAUTHORIZED;
  }
  if (status === 404) return GoogleCalendarErrorReason.NOT_FOUND;
  if (status === 410) return GoogleCalendarErrorReason.SYNC_TOKEN_EXPIRED;
  if (status === 412) return GoogleCalendarErrorReason.CONFLICT;
  if (status === 429) return GoogleCalendarErrorReason.RATE_LIMITED;
  if (status === 403) {
    return reasons.some((reason) => rateLimitReasons.includes(reason))
      ? GoogleCalendarErrorReason.RATE_LIMITED
      : GoogleCalendarErrorReason.FORBIDDEN;
  }
  return GoogleCalendarErrorReason.UNKNOWN;
};

export function toGoogleCalendarError(error: unknown) {
  const failed = failedResponse.safeParse(error);
  if (!failed.success) {
    return new GoogleCalendarError(GoogleCalendarErrorReason.UNKNOWN, null, { cause: error });
  }
  const { status, data } = failed.data.response;
  return new GoogleCalendarError(reasonOf(status, data), status, { cause: error });
}
