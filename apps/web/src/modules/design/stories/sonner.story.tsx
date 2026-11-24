import { Button } from "@zaped/ui/components/button";
import { toastClassNames, toastIcons } from "@zaped/ui/components/sonner";
import { toast } from "@zaped/ui/components/sonner";

import { defineStory, type Args } from "../lib/story";

type Status = Exclude<keyof typeof toastIcons, "close">;

const undo = (a: Args) => a.action === "undo";

function fire(a: Args) {
  const status = a.status as Status;
  const options = {
    description: a.description ? "Thu 12 Nov · 13:00 – 13:30" : undefined,
    action: undo(a) ? { label: "Undo", onClick: () => toast("Undone") } : undefined,
  };
  if (status === "loading") toast.loading(String(a.message), options);
  else toast[status](String(a.message), options);
}

export const sonnerStory = defineStory({
  id: "sonner",
  title: "Toast",
  group: "Primitives",
  description:
    "shadcn's Sonner Toaster with the design's toast: an inverted pill in the bottom-right corner, a coloured status icon and an Undo action. The preview shows the look; the button fires a real toast.",
  args: {
    status: {
      control: "select",
      options: ["success", "error", "warning", "info", "loading"],
      default: "success",
    },
    message: { control: "text", default: "Added to Inbox" },
    description: { control: "boolean", default: false },
    action: { control: "select", options: ["undo", "none"], default: "undo" },
  },
  render: (a) => (
    <div className="flex flex-col items-center gap-6">
      <div className={toastClassNames.toast}>
        <span className={toastClassNames.icon}>{toastIcons[a.status as Status]}</span>
        <div className={toastClassNames.content}>
          <div className={toastClassNames.title}>{a.message}</div>
          {a.description && (
            <div className={toastClassNames.description}>Thu 12 Nov · 13:00 – 13:30</div>
          )}
        </div>
        {undo(a) && (
          <button type="button" className={toastClassNames.actionButton}>
            Undo
          </button>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={() => fire(a)}>
        Show toast
      </Button>
    </div>
  ),
  code: (a) =>
    `toast.${a.status}("${a.message}"${
      undo(a) || a.description
        ? `, {${a.description ? `\n  description: "Thu 12 Nov · 13:00 – 13:30",` : ""}${undo(a) ? `\n  action: { label: "Undo", onClick: undo },` : ""}\n}`
        : ""
    })`,
  matrix: { rows: "status", cols: "action" },
});
