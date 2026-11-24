import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { createFileSource } from "./source";

const directory = mkdtempSync(join(tmpdir(), "zaped-email-"));
const file = join(directory, "hello.html");

afterAll(() => rmSync(directory, { recursive: true, force: true }));

describe("createFileSource", () => {
  it("rereads the file on every call by default, so edits show up", () => {
    writeFileSync(file, "one");
    const source = createFileSource(directory);
    expect(source.read("hello.html")).toBe("one");
    writeFileSync(file, "two");
    expect(source.read("hello.html")).toBe("two");
  });

  it("keeps the first read when caching", () => {
    writeFileSync(file, "one");
    const source = createFileSource(directory, { cache: true });
    expect(source.read("hello.html")).toBe("one");
    writeFileSync(file, "two");
    expect(source.read("hello.html")).toBe("one");
  });

  it("names the full path when a file is missing", () => {
    expect(() => createFileSource(directory).read("nope.html")).toThrow(
      join(directory, "nope.html"),
    );
  });
});
