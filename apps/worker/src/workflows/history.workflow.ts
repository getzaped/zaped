import { DBOS } from "@dbos-inc/dbos-sdk";
import { JOBS } from "@zaped/jobs";
import { log } from "evlog";

import { WORKFLOW_HISTORY } from "../constants/history";

const pruneBatch = async (completedBefore: string) => {
  const finished = await DBOS.listWorkflows({
    status: [...WORKFLOW_HISTORY.FINISHED_STATUSES],
    completedBefore,
    limit: WORKFLOW_HISTORY.BATCH_SIZE,
    loadInput: false,
    loadOutput: false,
  });
  if (finished.length > 0) {
    await DBOS.deleteWorkflows(finished.map((workflow) => workflow.workflowID));
  }
  return finished.length;
};

export function registerHistoryWorkflows() {
  const prune = DBOS.registerWorkflow(
    async (scheduledAt: Date) => {
      const cutoff = new Date(
        scheduledAt.getTime() - WORKFLOW_HISTORY.RETENTION_DAYS * WORKFLOW_HISTORY.DAY_MS,
      );
      let deleted = 0;
      let batch = 0;
      do {
        batch = await pruneBatch(cutoff.toISOString());
        deleted += batch;
      } while (batch === WORKFLOW_HISTORY.BATCH_SIZE);
      log.info({ action: "workflow.prune", cutoff: cutoff.toISOString(), deleted });
    },
    { name: JOBS.WORKFLOWS.HISTORY_PRUNE },
  );

  return {
    schedules: [
      {
        scheduleName: WORKFLOW_HISTORY.SCHEDULE.NAME,
        workflowFn: prune,
        schedule: WORKFLOW_HISTORY.SCHEDULE.CRON,
        cronTimezone: WORKFLOW_HISTORY.SCHEDULE.TIMEZONE,
      },
    ],
  };
}
