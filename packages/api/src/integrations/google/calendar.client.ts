import { calendar, type calendar_v3 } from "@googleapis/calendar";
import type { OAuth2Client } from "google-auth-library";
import z from "zod";

import { GOOGLE_CALENDAR } from "../../constants/calendar";
import { toGoogleCalendarError } from "./calendar.error";

const googlePage = z.object({
  items: z.array(z.unknown()).default([]),
  nextPageToken: z.string().nullish(),
  nextSyncToken: z.string().nullish(),
});

export type GooglePage = z.infer<typeof googlePage>;

type FetchPage = (pageToken: string | undefined) => Promise<{ data: unknown }>;

async function* pagesFrom(fetchPage: FetchPage, pageToken?: string): AsyncGenerator<GooglePage> {
  const response = await fetchPage(pageToken).catch((error: unknown) => {
    throw toGoogleCalendarError(error);
  });
  const page = googlePage.parse(response.data);
  yield page;
  if (page.nextPageToken) yield* pagesFrom(fetchPage, page.nextPageToken);
}

export class GoogleCalendarClient {
  private api(client: OAuth2Client): calendar_v3.Calendar {
    return calendar({
      version: "v3",
      auth: client,
      timeout: GOOGLE_CALENDAR.TIMEOUT_MS,
      retry: true,
    });
  }

  private eventPages(
    client: OAuth2Client,
    params: calendar_v3.Params$Resource$Events$List,
  ): AsyncGenerator<GooglePage> {
    const api = this.api(client);
    return pagesFrom((pageToken) =>
      api.events.list({
        ...params,
        singleEvents: true,
        maxResults: GOOGLE_CALENDAR.PAGE_SIZE,
        pageToken,
      }),
    );
  }

  async listCalendars(client: OAuth2Client): Promise<unknown[]> {
    const api = this.api(client);
    const pages = await Array.fromAsync(
      pagesFrom((pageToken) =>
        api.calendarList.list({ maxResults: GOOGLE_CALENDAR.PAGE_SIZE, pageToken }),
      ),
    );
    return pages.flatMap((page) => page.items);
  }

  listEventsSince(
    client: OAuth2Client,
    calendarId: string,
    syncToken: string,
  ): AsyncGenerator<GooglePage> {
    return this.eventPages(client, { calendarId, syncToken });
  }

  listEventsBetween(
    client: OAuth2Client,
    calendarId: string,
    from: Date,
    to: Date,
  ): AsyncGenerator<GooglePage> {
    return this.eventPages(client, {
      calendarId,
      timeMin: from.toISOString(),
      timeMax: to.toISOString(),
    });
  }
}
