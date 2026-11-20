import { DBOSClient, type WorkflowHandle } from "@dbos-inc/dbos-sdk";

import { JOBS, type JobQueue, type JobWorkflow } from "./constants";

export type JobClientConfig = {
  systemDatabaseUrl: string;
};

export type Job = {
  workflow: JobWorkflow;
  queue: JobQueue;
  key: string;
};

type AnyWorkflow = (...args: unknown[]) => Promise<unknown>;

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

  async close() {
    const client = this.client;
    this.client = undefined;
    if (client) await (await client).destroy();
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
