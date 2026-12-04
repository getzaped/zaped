import { DBOS } from "@dbos-inc/dbos-sdk";
import {
  CalendarEventSyncOutcome,
  CalendarSyncMode,
  CalendarSyncOutcome,
  type CalendarChannelService,
  type CalendarEventSyncResult,
  type CalendarSyncService,
} from "@zaped/api";
import { JOBS } from "@zaped/jobs";
import { log } from "evlog";

import { CALENDAR_SCHEDULES, CALENDAR_STEP_RETRY, CALENDAR_STEPS } from "../constants/calendar";

const totals = (calendars: CalendarEventSyncResult[]) => ({
  calendars: calendars.length,
  skipped: calendars.filter((entry) => entry.outcome === CalendarEventSyncOutcome.SKIPPED).length,
  saved: calendars.reduce((sum, entry) => sum + entry.saved, 0),
  deleted: calendars.reduce((sum, entry) => sum + entry.deleted, 0),
});

export function registerCalendarSyncWorkflows(
  sync: CalendarSyncService,
  channels: CalendarChannelService,
) {
  const syncCalendars = async (
    connectionId: string,
    calendarIds: string[],
    mode: CalendarSyncMode,
  ) => {
    const results: CalendarEventSyncResult[] = [];
    for (const calendarId of calendarIds) {
      const result = await DBOS.runStep(() => sync.syncCalendar(connectionId, calendarId, mode), {
        name: CALENDAR_STEPS.SYNC_CALENDAR,
        ...CALENDAR_STEP_RETRY,
      });
      if (result.outcome === CalendarEventSyncOutcome.NEEDS_RECONNECT) return null;
      results.push(result);
    }
    return results;
  };

  const syncConnection = DBOS.registerWorkflow(
    async (connectionId: string, mode: CalendarSyncMode) => {
      const list = await DBOS.runStep(() => sync.syncCalendarList(connectionId), {
        name: CALENDAR_STEPS.SYNC_CALENDAR_LIST,
        ...CALENDAR_STEP_RETRY,
      });
      if (list.outcome !== CalendarSyncOutcome.SYNCED) {
        log.info({ action: "calendar.sync", connectionId, mode, outcome: list.outcome });
        return list.outcome;
      }
      const calendars = await syncCalendars(connectionId, list.calendarIds, mode);
      if (!calendars) {
        const outcome = CalendarSyncOutcome.NEEDS_RECONNECT;
        log.info({ action: "calendar.sync", connectionId, mode, outcome });
        return outcome;
      }
      await DBOS.runStep(() => sync.finishSync(connectionId), {
        name: CALENDAR_STEPS.FINISH_SYNC,
        ...CALENDAR_STEP_RETRY,
      });
      const { opened } = await DBOS.runStep(() => channels.ensureChannels(connectionId), {
        name: CALENDAR_STEPS.ENSURE_CHANNELS,
        ...CALENDAR_STEP_RETRY,
      });
      const outcome = CalendarSyncOutcome.SYNCED;
      log.info({
        action: "calendar.sync",
        connectionId,
        mode,
        outcome,
        ...totals(calendars),
        channelsOpened: opened,
      });
      return outcome;
    },
    { name: JOBS.WORKFLOWS.CALENDAR_SYNC_CONNECTION },
  );

  const enqueueAll = async (mode: CalendarSyncMode) => {
    const connectionIds = await DBOS.runStep(() => sync.connectionsToSync(mode), {
      name: CALENDAR_STEPS.LIST_CONNECTIONS,
      ...CALENDAR_STEP_RETRY,
    });
    await Array.fromAsync(connectionIds, (connectionId) =>
      DBOS.startWorkflow(syncConnection, {
        queueName: JOBS.QUEUES.CALENDAR_SYNC.NAME,
        enqueueOptions: { deduplicationID: connectionId },
        duplicationPolicy: "return-existing",
      })(connectionId, mode),
    );
    log.info({ action: "calendar.enqueue", mode, connections: connectionIds.length });
  };

  const sweep = DBOS.registerWorkflow(() => enqueueAll(CalendarSyncMode.INCREMENTAL), {
    name: JOBS.WORKFLOWS.CALENDAR_SWEEP,
  });

  const fullSync = DBOS.registerWorkflow(() => enqueueAll(CalendarSyncMode.FULL), {
    name: JOBS.WORKFLOWS.CALENDAR_FULL_SYNC,
  });

  return {
    queue: {
      name: JOBS.QUEUES.CALENDAR_SYNC.NAME,
      options: { workerConcurrency: JOBS.QUEUES.CALENDAR_SYNC.WORKER_CONCURRENCY },
    },
    schedules: [
      {
        scheduleName: CALENDAR_SCHEDULES.SWEEP.NAME,
        workflowFn: sweep,
        schedule: CALENDAR_SCHEDULES.SWEEP.CRON,
        cronTimezone: CALENDAR_SCHEDULES.TIMEZONE,
      },
      {
        scheduleName: CALENDAR_SCHEDULES.FULL_SYNC.NAME,
        workflowFn: fullSync,
        schedule: CALENDAR_SCHEDULES.FULL_SYNC.CRON,
        cronTimezone: CALENDAR_SCHEDULES.TIMEZONE,
      },
    ],
  };
}
