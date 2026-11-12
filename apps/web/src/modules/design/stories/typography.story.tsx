import { defineStory } from "../lib/story";

const scale = [
  { name: "Title H4", className: "text-3xl font-medium", spec: "32 / 40 · 500" },
  { name: "Title H5", className: "text-2xl font-medium", spec: "24 / 32 · 500" },
  { name: "Title H6", className: "text-xl font-medium", spec: "20 / 28 · 500" },
  { name: "Label LG", className: "text-lg font-medium", spec: "18 / 24 · 500" },
  { name: "Label MD", className: "text-base font-medium", spec: "16 / 24 · 500" },
  { name: "Label SM", className: "text-sm font-medium", spec: "14 / 20 · 500" },
  { name: "Label XS", className: "text-xs font-medium", spec: "12 / 16 · 500" },
  { name: "Paragraph MD", className: "text-base", spec: "16 / 24 · 400" },
  { name: "Paragraph SM", className: "text-sm", spec: "14 / 20 · 400" },
  { name: "Paragraph XS", className: "text-xs", spec: "12 / 16 · 400" },
  {
    name: "Subheading",
    className: "text-xs font-medium uppercase tracking-wider",
    spec: "12 / 16 · 500 · caps",
  },
];

export const typographyStory = defineStory({
  id: "typography",
  title: "Typography",
  group: "Foundations",
  description:
    "Inter, with AlignUI's sizes, line heights and tracking on Tailwind's text-* names. Labels are font-medium, paragraphs regular.",
  args: {
    sample: { control: "text", default: "Plan the week, then protect it" },
    muted: { control: "boolean", default: false },
  },
  render: ({ sample, muted }) => (
    <div className="flex w-full flex-col divide-y divide-border">
      {scale.map((row) => (
        <div key={row.name} className="grid grid-cols-[160px_1fr] items-baseline gap-6 py-4">
          <div>
            <div className="text-xs font-medium">{row.name}</div>
            <div className="text-xs text-muted-foreground tabular-nums">{row.spec}</div>
            <code className="text-xs text-muted-foreground">{row.className}</code>
          </div>
          <div className={`${row.className} ${muted ? "text-muted-foreground" : ""} truncate`}>
            {String(sample)}
          </div>
        </div>
      ))}
      <div className="grid grid-cols-[160px_1fr] items-baseline gap-6 py-4">
        <div>
          <div className="text-xs font-medium">Times</div>
          <code className="text-xs text-muted-foreground">tabular-nums</code>
        </div>
        <div className="text-sm tabular-nums">09:30 – 10:00 · 11:11 – 12:45</div>
      </div>
    </div>
  ),
});
