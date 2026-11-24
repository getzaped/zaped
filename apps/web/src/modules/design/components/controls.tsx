import type { Args, Story } from "../lib/story";

const field =
  "h-8 w-full rounded-md bg-background px-2.5 text-sm shadow-xs inset-ring inset-ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function Controls({
  story,
  args,
  onChange,
}: {
  story: Story;
  args: Args;
  onChange: (key: string, value: string | boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      {Object.entries(story.args).map(([key, c]) => (
        <label key={key} className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {key}
          </span>
          {c.control === "select" && (
            <select
              className={field}
              value={String(args[key])}
              onChange={(e) => onChange(key, e.target.value)}
            >
              {c.options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          )}
          {c.control === "text" && (
            <input
              className={field}
              value={String(args[key])}
              onChange={(e) => onChange(key, e.target.value)}
            />
          )}
          {c.control === "boolean" && (
            <span className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="size-4 accent-foreground"
                checked={Boolean(args[key])}
                onChange={(e) => onChange(key, e.target.checked)}
              />
              {args[key] ? "on" : "off"}
            </span>
          )}
        </label>
      ))}
    </div>
  );
}
