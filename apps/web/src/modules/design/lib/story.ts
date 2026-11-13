import type { ReactNode } from "react";

export type Control =
  | { control: "select"; options: readonly string[]; default: string }
  | { control: "boolean"; default?: boolean }
  | { control: "text"; default: string };

export type Args = Record<string, string | boolean>;

export interface Story {
  id: string;
  title: string;
  group: "Foundations" | "Primitives" | "Molecules" | "Compounds" | "Mobile";
  description: string;
  args: Record<string, Control>;
  render: (args: Args, theme: "light" | "dark") => ReactNode;
  code?: (args: Args) => string;
  matrix?: { rows: string; cols: string };
}

export const defineStory = (story: Story) => story;

export const initialArgs = (story: Story): Args =>
  Object.fromEntries(Object.entries(story.args).map(([key, c]) => [key, c.default ?? false]));
