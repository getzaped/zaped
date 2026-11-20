import { DBOSClient } from "@dbos-inc/dbos-sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { JobClient } from "./client";
import { JOB_RESULT, JOBS } from "./constants";

const handle = {
  workflowID: "workflow-1",
  getStatus: vi.fn(async () => ({ status: "SUCCESS" })),
  getResult: vi.fn(async (): Promise<unknown> => "SYNCED"),
};
const fake = {
  enqueue: vi.fn(async () => handle),
  destroy: vi.fn(async () => undefined),
};

vi.mock("@dbos-inc/dbos-sdk", () => ({
  DBOSClient: { create: vi.fn(async () => fake) },
}));

const config = { systemDatabaseUrl: "postgres://localhost:1/never-connected" };
const job = {
  workflow: JOBS.WORKFLOWS.CALENDAR_SYNC_CONNECTION,
  queue: JOBS.QUEUES.CALENDAR_SYNC.NAME,
  key: "connection-1",
};

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("JobClient", () => {
  it("connects only when the first job is queued", async () => {
    const jobs = new JobClient(config);
    expect(DBOSClient.create).not.toHaveBeenCalled();
    await jobs.enqueue(job, "connection-1");
    expect(DBOSClient.create).toHaveBeenCalledWith({
      systemDatabaseUrl: config.systemDatabaseUrl,
      applicationName: JOBS.APPLICATION,
    });
  });

  it("queues with the key as the deduplication id and returns the handle", async () => {
    const jobs = new JobClient(config);
    const result = await jobs.enqueue(job, "connection-1", "INCREMENTAL");
    expect(fake.enqueue).toHaveBeenCalledWith(
      {
        workflowName: JOBS.WORKFLOWS.CALENDAR_SYNC_CONNECTION,
        queueName: JOBS.QUEUES.CALENDAR_SYNC.NAME,
        deduplicationID: "connection-1",
        duplicationPolicy: "return-existing",
      },
      "connection-1",
      "INCREMENTAL",
    );
    expect(result).toBe(handle);
  });

  it("reuses one connection", async () => {
    const jobs = new JobClient(config);
    await Promise.all([jobs.enqueue(job), jobs.enqueue(job)]);
    expect(DBOSClient.create).toHaveBeenCalledOnce();
  });

  it("tries to connect again after a failed connection", async () => {
    vi.mocked(DBOSClient.create).mockRejectedValueOnce(new Error("down"));
    const jobs = new JobClient(config);
    await expect(jobs.enqueue(job)).rejects.toThrow("down");
    await jobs.enqueue(job);
    expect(DBOSClient.create).toHaveBeenCalledTimes(2);
  });

  it("closes an open connection and skips one never opened", async () => {
    await new JobClient(config).close();
    expect(fake.destroy).not.toHaveBeenCalled();
    const jobs = new JobClient(config);
    await jobs.enqueue(job);
    await jobs.close();
    expect(fake.destroy).toHaveBeenCalledOnce();
  });
});

describe("JobClient.run", () => {
  const status = (value: string) => ({ status: value });

  it("returns the result of a job that finishes in time", async () => {
    const jobs = new JobClient(config);
    await expect(jobs.run(job, 1_000, "connection-1")).resolves.toEqual({
      finished: true,
      result: "SYNCED",
    });
  });

  it("checks again until the job finishes", async () => {
    vi.useFakeTimers();
    handle.getStatus
      .mockResolvedValueOnce(status("ENQUEUED"))
      .mockResolvedValueOnce(status("PENDING"))
      .mockResolvedValueOnce(status("SUCCESS"));
    const result = new JobClient(config).run(job, 5_000);
    await vi.advanceTimersByTimeAsync(JOB_RESULT.POLL_MS * 2);
    await expect(result).resolves.toEqual({ finished: true, result: "SYNCED" });
    expect(handle.getStatus).toHaveBeenCalledTimes(3);
  });

  it("stops checking at the deadline and reports the job as unfinished", async () => {
    vi.useFakeTimers();
    handle.getStatus.mockResolvedValue(status("PENDING"));
    const result = new JobClient(config).run(job, 1_200);
    await vi.advanceTimersByTimeAsync(5_000);
    await expect(result).resolves.toEqual({ finished: false });
    const checks = handle.getStatus.mock.calls.length;
    await vi.advanceTimersByTimeAsync(5_000);
    expect(handle.getStatus).toHaveBeenCalledTimes(checks);
    expect(handle.getResult).not.toHaveBeenCalled();
  });

  it("rethrows the error of a job that failed", async () => {
    handle.getStatus.mockResolvedValue(status("ERROR"));
    handle.getResult.mockRejectedValue(new Error("rate limited"));
    await expect(new JobClient(config).run(job, 1_000)).rejects.toThrow("rate limited");
  });
});
