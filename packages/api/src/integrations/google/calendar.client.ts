import { calendar, type calendar_v3 } from "@googleapis/calendar";
import type { OAuth2Client } from "google-auth-library";
import z from "zod";

import { CALENDAR_CHANNELS, GOOGLE_CALENDAR } from "../../constants/calendar";
import { toGoogleCalendarError } from "./calendar.error";

const googlePage = z.object({
  items: z.array(z.unknown()).default([]),
  nextPageToken: z.string().nullish(),
  nextSyncToken: z.string().nullish(),
});

export type GooglePage = z.infer<typeof googlePage>;

const googleChannel = z.object({ resourceId: z.string(), expiration: z.coerce.number() });

export type GoogleChannelRequest = { id: string; token: string; address: string };

const rethrow = (error: unknown): never => {
  throw toGoogleCalendarError(error);
};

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

  async getEvent(client: OAuth2Client, calendarId: string, eventId: string): Promise<unknown> {
    const response = await this.api(client).events.get({ calendarId, eventId }).catch(rethrow);
    return response.data;
  }

  async insertEvent(
    client: OAuth2Client,
    calendarId: string,
    event: calendar_v3.Schema$Event,
  ): Promise<unknown> {
    const response = await this.api(client)
      .events.insert({
        calendarId,
        requestBody: event,
        sendUpdates: GOOGLE_CALENDAR.SEND_UPDATES,
      })
      .catch(rethrow);
    return response.data;
  }

  async patchEvent(
    client: OAuth2Client,
    calendarId: string,
    eventId: string,
    etag: string,
    event: calendar_v3.Schema$Event,
  ): Promise<unknown> {
    const response = await this.api(client)
      .events.patch(
        { calendarId, eventId, requestBody: event, sendUpdates: GOOGLE_CALENDAR.SEND_UPDATES },
        { headers: { [GOOGLE_CALENDAR.IF_MATCH_HEADER]: etag } },
      )
      .catch(rethrow);
    return response.data;
  }

  async deleteEvent(client: OAuth2Client, calendarId: string, eventId: string, etag: string) {
    await this.api(client)
      .events.delete(
        { calendarId, eventId, sendUpdates: GOOGLE_CALENDAR.SEND_UPDATES },
        { headers: { [GOOGLE_CALENDAR.IF_MATCH_HEADER]: etag } },
      )
      .catch(rethrow);
  }

  async watchEvents(client: OAuth2Client, calendarId: string, channel: GoogleChannelRequest) {
    const response = await this.api(client)
      .events.watch({
        calendarId,
        requestBody: {
          id: channel.id,
          token: channel.token,
          address: channel.address,
          type: CALENDAR_CHANNELS.TYPE,
          params: { ttl: String(CALENDAR_CHANNELS.TTL_SECONDS) },
        },
      })
      .catch(rethrow);
    const watched = googleChannel.parse(response.data);
    return { resourceId: watched.resourceId, expiresAt: new Date(watched.expiration) };
  }

  async stopChannel(client: OAuth2Client, id: string, resourceId: string) {
    await this.api(client).channels.stop({ requestBody: { id, resourceId } }).catch(rethrow);
  }
}
