import { RiSearch2Line } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { Kbd, KbdGroup } from "@zaped/ui/components/kbd";

import { defineStory, type Args } from "../lib/story";

const keys = (a: Args) => String(a.keys).split(" ").filter(Boolean);

function Keys({ a }: { a: Args }) {
  const k = keys(a);
  if (!a.group) return <Kbd>{k.join("")}</Kbd>;
  return (
    <KbdGroup>
      {k.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
    </KbdGroup>
  );
}

export const kbdStory = defineStory({
  id: "kbd",
  title: "Kbd",
  group: "Primitives",
  description:
    "shadcn's Kbd for keyboard hints. Inside a filled button it turns into an outline in the button's text colour.",
  args: {
    keys: { control: "text", default: "⌘ K" },
    group: { control: "boolean", default: false },
  },
  render: (a) => (
    <div className="flex flex-wrap items-center gap-6">
      <Keys a={a} />
      <Button variant="outline">
        <RiSearch2Line data-icon="inline-start" />
        Search
        <Keys a={a} />
      </Button>
      <Button>
        <RiSearch2Line data-icon="inline-start" />
        Search
        <Keys a={a} />
      </Button>
    </div>
  ),
  code: (a) => {
    const k = keys(a);
    return a.group
      ? `<KbdGroup>\n${k.map((key) => `  <Kbd>${key}</Kbd>`).join("\n")}\n</KbdGroup>`
      : `<Kbd>${k.join("")}</Kbd>`;
  },
});
