import { DBOSClient, type WorkflowHandle } from "@dbos-inc/dbos-sdk";

import { JOB_RESULT, JOBS, type JobQueue, type JobWorkflow } from "./constants";

export type JobClientConfig = {
  systemDatabaseUrl: string;
};

export type Job = {
  workflow: JobWorkflow;
  queue: JobQueue;
  key: string;
};

export type JobResult = { finished: true; result: unknown } | { finished: false };

type AnyWorkflow = (...args: unknown[]) => Promise<unknown>;

const activeStatuses = new Set<string>(JOB_RESULT.ACTIVE_STATUSES);

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class JobClient {
  private client: Promise<DBOSClient> | undefined;

  constructor(private readonly config: JobClientConfig) {}

  async enqueue(job: Job, ...args: unknown[]): Promise<WorkflowHandle<unknown>> {
    const client = await this.connect();
    return client.enqueue<AnyWorkflow>(
      {
        workflowName: job.workflow,
        queueName: job.queue,
        deduplicationID: job.key,
        duplicationPolicy: "return-existing",
      },
      ...args,
    );
  }

  async run(job: Job, timeoutMs: number, ...args: unknown[]): Promise<JobResult> {
    const handle = await this.enqueue(job, ...args);
    return this.waitFor(handle, Date.now() + timeoutMs);
  }

  async close() {
    const client = this.client;
    this.client = undefined;
    if (client) await (await client).destroy();
  }

  private async waitFor(handle: WorkflowHandle<unknown>, deadline: number): Promise<JobResult> {
    const status = await handle.getStatus();
    if (status && !activeStatuses.has(status.status)) {
      return { finished: true, result: await handle.getResult() };
    }
    const remaining = deadline - Date.now();
    if (remaining <= 0) return { finished: false };
    await pause(Math.min(JOB_RESULT.POLL_MS, remaining));
    return this.waitFor(handle, deadline);
  }

  private connect() {
    this.client ??= DBOSClient.create({
      systemDatabaseUrl: this.config.systemDatabaseUrl,
      applicationName: JOBS.APPLICATION,
    }).catch((error: unknown) => {
      this.client = undefined;
      throw error;
    });
    return this.client;
  }
}
