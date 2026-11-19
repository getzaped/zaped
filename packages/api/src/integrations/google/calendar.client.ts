import { auth, calendar, type calendar_v3 } from "@googleapis/calendar";

import { GOOGLE_CALENDAR } from "../../constants/calendar";
import { toGoogleCalendarError } from "./calendar.error";

export type EventWindow = { syncToken: string } | { timeMin: Date; timeMax: Date };

export type EventPage = {
  events: calendar_v3.Schema$Event[];
  nextSyncToken: string | null;
};

const windowParams = (window: EventWindow) =>
  "syncToken" in window
    ? { syncToken: window.syncToken }
    : { timeMin: window.timeMin.toISOString(), timeMax: window.timeMax.toISOString() };

export class GoogleCalendarClient {
  private api(accessToken: string) {
    const client = new auth.OAuth2();
    client.setCredentials({ access_token: accessToken });
    return calendar({
      version: "v3",
      auth: client,
      timeout: GOOGLE_CALENDAR.TIMEOUT_MS,
      retry: true,
    });
  }

  async listCalendars(accessToken: string) {
    const api = this.api(accessToken);
    const calendars: calendar_v3.Schema$CalendarListEntry[] = [];
    let pageToken: string | undefined;
    try {
      do {
        const { data } = await api.calendarList.list({
          maxResults: GOOGLE_CALENDAR.PAGE_SIZE,
          pageToken,
        });
        calendars.push(...(data.items ?? []));
        pageToken = data.nextPageToken ?? undefined;
      } while (pageToken);
    } catch (error) {
      throw toGoogleCalendarError(error);
    }
    return calendars;
  }

  async listEvents(accessToken: string, calendarId: string, window: EventWindow) {
    const api = this.api(accessToken);
    const page: EventPage = { events: [], nextSyncToken: null };
    let pageToken: string | undefined;
    try {
      do {
        const { data } = await api.events.list({
          calendarId,
          singleEvents: true,
          maxResults: GOOGLE_CALENDAR.PAGE_SIZE,
          pageToken,
          ...windowParams(window),
        });
        page.events.push(...(data.items ?? []));
        page.nextSyncToken = data.nextSyncToken ?? page.nextSyncToken;
        pageToken = data.nextPageToken ?? undefined;
      } while (pageToken);
    } catch (error) {
      throw toGoogleCalendarError(error);
    }
    return page;
  }
}
