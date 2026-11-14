import { Calendar, type DateRange } from "@zaped/ui/components/calendar";
import { useState } from "react";

import { defineStory, type Args } from "../lib/story";

const month = new Date(2026, 10, 1);
const today = new Date(2026, 10, 12);

function Demo({ a }: { a: Args }) {
  const [single, setSingle] = useState<Date | undefined>(new Date(2026, 10, 18));
  const [range, setRange] = useState<DateRange | undefined>({
    from: new Date(2026, 10, 16),
    to: new Date(2026, 10, 20),
  });
  const common = {
    size: a.size as "default" | "sm",
    defaultMonth: month,
    today,
    numberOfMonths: Number(a.months),
    weekStartsOn: 1 as const,
    weekBand: a.weekBand ? today : undefined,
    disabled: a.weekends ? { dayOfWeek: [0, 6] } : undefined,
    className: "rounded-2xl bg-background shadow-md inset-ring inset-ring-border",
  };
  if (a.mode === "range")
    return <Calendar {...common} mode="range" selected={range} onSelect={setRange} />;
  return <Calendar {...common} mode="single" selected={single} onSelect={setSingle} />;
}

export const calendarStory = defineStory({
  id: "calendar",
  title: "Calendar",
  group: "Primitives",
  description:
    "shadcn's Calendar on react-day-picker. default is the date picker: 40px days and the month in a grey pill. sm is the compact month for the toolbar, with today filled and an optional band over the current week.",
  args: {
    size: { control: "select", options: ["default", "sm"], default: "default" },
    mode: { control: "select", options: ["single", "range"], default: "single" },
    months: { control: "select", options: ["1", "2"], default: "1" },
    weekBand: { control: "boolean", default: false },
    weekends: { control: "boolean", default: false },
  },
  render: (a) => <Demo key={`${a.mode}-${a.size}-${a.months}`} a={a} />,
  code: (a) => {
    const attrs = [
      a.size !== "default" && `size="${a.size}"`,
      `mode="${a.mode}"`,
      "selected={value} onSelect={setValue}",
      a.months !== "1" && `numberOfMonths={${a.months}}`,
      a.weekBand && "weekBand={new Date()}",
      a.weekends && "disabled={{ dayOfWeek: [0, 6] }}",
    ].filter(Boolean);
    return `<Calendar${attrs.length ? " " + attrs.join(" ") : ""} />`;
  },
});
