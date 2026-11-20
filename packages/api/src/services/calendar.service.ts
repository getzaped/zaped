import type { LinkedAccount } from "@zaped/auth";

import { GOOGLE_CALENDAR } from "../constants/calendar";
import { emailFromIdToken } from "../integrations/google/id-token";
import type { CalendarConnectionRepository } from "../repositories/calendar-connection.repository";

const grantedScopes = (scope: string | null | undefined) => new Set((scope ?? "").split(/[\s,]+/));

const hasCalendarScopes = (scope: string | null | undefined) => {
  const granted = grantedScopes(scope);
  return GOOGLE_CALENDAR.SCOPES.every((required) => granted.has(required));
};

export class CalendarService {
  constructor(private readonly connections: CalendarConnectionRepository) {}

  async connectAccount(account: LinkedAccount) {
    if (account.providerId !== GOOGLE_CALENDAR.PROVIDER_ID) return null;
    if (!hasCalendarScopes(account.scope)) return null;
    const email = emailFromIdToken(account.idToken);
    if (!email) return null;
    return this.connections.upsertForAccount({
      userId: account.userId,
      accountId: account.id,
      email,
    });
  }
}
