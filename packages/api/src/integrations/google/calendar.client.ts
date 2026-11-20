import { auth, calendar, type calendar_v3 } from "@googleapis/calendar";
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
  private api(accessToken: string): calendar_v3.Calendar {
    const client = new auth.OAuth2();
    client.setCredentials({ access_token: accessToken });
    return calendar({
      version: "v3",
      auth: client,
      timeout: GOOGLE_CALENDAR.TIMEOUT_MS,
      retry: true,
    });
  }

  private eventPages(
    accessToken: string,
    params: calendar_v3.Params$Resource$Events$List,
  ): AsyncGenerator<GooglePage> {
    const api = this.api(accessToken);
    return pagesFrom((pageToken) =>
      api.events.list({
        ...params,
        singleEvents: true,
        maxResults: GOOGLE_CALENDAR.PAGE_SIZE,
        pageToken,
      }),
    );
  }

  async listCalendars(accessToken: string): Promise<unknown[]> {
    const api = this.api(accessToken);
    const pages = await Array.fromAsync(
      pagesFrom((pageToken) =>
        api.calendarList.list({ maxResults: GOOGLE_CALENDAR.PAGE_SIZE, pageToken }),
      ),
    );
    return pages.flatMap((page) => page.items);
  }

  listEventsSince(
    accessToken: string,
    calendarId: string,
    syncToken: string,
  ): AsyncGenerator<GooglePage> {
    return this.eventPages(accessToken, { calendarId, syncToken });
  }

  listEventsBetween(
    accessToken: string,
    calendarId: string,
    from: Date,
    to: Date,
  ): AsyncGenerator<GooglePage> {
    return this.eventPages(accessToken, {
      calendarId,
      timeMin: from.toISOString(),
      timeMax: to.toISOString(),
    });
  }
}
