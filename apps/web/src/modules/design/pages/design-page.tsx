import { RiMoonLine, RiSunLine } from "@remixicon/react";
import { getRouteApi, Link } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { cn } from "@zaped/ui/lib/utils";
import { useState } from "react";

import { Canvas } from "../components/canvas";
import { Code } from "../components/code";
import { Controls } from "../components/controls";
import { initialArgs, type Args, type Story } from "../lib/story";
import { stories } from "../stories";

const route = getRouteApi("/design");
const groups = [...new Set(stories.map((s) => s.group))];

export function DesignPage() {
  const { c, theme, a } = route.useSearch();
  const navigate = route.useNavigate();
  const story = stories.find((s) => s.id === c) ?? stories[0];
  const setTheme = (t: "light" | "dark") =>
    navigate({ search: (s) => ({ ...s, theme: t }), replace: true });
  const setSaved = (args: Args) => {
    const base = initialArgs(story);
    const changed = Object.fromEntries(Object.entries(args).filter(([k, v]) => base[k] !== v));
    navigate({
      search: (s) => ({ ...s, a: Object.keys(changed).length ? changed : undefined }),
      replace: true,
    });
  };

  return (
    <div className="grid min-h-0 grid-cols-[220px_minmax(0,1fr)]">
      <nav className="flex flex-col gap-1 overflow-y-auto border-r p-3">
        {groups.map((g) => (
          <div key={g} className="flex flex-col gap-0.5 pb-3">
            <div className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {g}
            </div>
            {stories
              .filter((s) => s.group === g)
              .map((s) => (
                <Link
                  key={s.id}
                  to="/design"
                  search={{ c: s.id, theme }}
                  className={cn(
                    "rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                    s.id === story.id && "bg-muted text-foreground",
                  )}
                >
                  {s.title}
                </Link>
              ))}
          </div>
        ))}
      </nav>
      <StoryView
        key={story.id}
        story={story}
        saved={a}
        onArgs={setSaved}
        theme={theme}
        onTheme={setTheme}
      />
    </div>
  );
}

function StoryView({
  story,
  saved,
  onArgs,
  theme,
  onTheme,
}: {
  story: Story;
  saved?: Args;
  onArgs: (args: Args) => void;
  theme: "light" | "dark";
  onTheme: (t: "light" | "dark") => void;
}) {
  const [args, setArgs] = useState<Args>(() => ({ ...initialArgs(story), ...saved }));
  const set = (key: string, value: string | boolean) => {
    const next = { ...args, [key]: value };
    setArgs(next);
    onArgs(next);
  };
  const matrix = story.matrix && {
    rows: options(story, story.matrix.rows),
    cols: options(story, story.matrix.cols),
  };

  return (
    <div className="grid min-h-0 grid-cols-[minmax(0,1fr)_280px]">
      <main className="flex min-w-0 flex-col gap-6 overflow-y-auto p-8">
        <header className="flex items-start justify-between gap-6">
          <div>
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              {story.group}
            </div>
            <h1 className="mt-1 text-2xl font-medium">{story.title}</h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">{story.description}</p>
          </div>
          <div className="flex gap-1 rounded-lg bg-muted p-1">
            <Button
              size="xs"
              variant={theme === "light" ? "outline" : "ghost"}
              onClick={() => onTheme("light")}
            >
              <RiSunLine />
              Light
            </Button>
            <Button
              size="xs"
              variant={theme === "dark" ? "outline" : "ghost"}
              onClick={() => onTheme("dark")}
            >
              <RiMoonLine />
              Dark
            </Button>
          </div>
        </header>

        <Canvas theme={theme} className="flex min-h-56 items-center justify-center p-10">
          {story.render(args)}
        </Canvas>

        {story.code && <Code code={story.code(args)} />}

        {matrix && story.matrix && (
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-medium">
              Every {story.matrix.rows} × {story.matrix.cols}
            </h2>
            <Canvas theme={theme} className="overflow-x-auto p-6">
              <table className="border-separate border-spacing-x-6 border-spacing-y-3">
                <thead>
                  <tr>
                    <th />
                    {matrix.cols.map((col) => (
                      <th key={col} className="text-left text-xs font-medium text-muted-foreground">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrix.rows.map((row) => (
                    <tr key={row}>
                      <td className="text-xs font-medium text-muted-foreground">{row}</td>
                      {matrix.cols.map((col) => (
                        <td key={col}>
                          {story.render({
                            ...args,
                            [story.matrix!.rows]: row,
                            [story.matrix!.cols]: col,
                          })}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Canvas>
          </section>
        )}
      </main>
      <aside className="overflow-y-auto border-l p-5">
        <div className="pb-4 text-sm font-medium">Parameters</div>
        <Controls story={story} args={args} onChange={set} />
      </aside>
    </div>
  );
}

function options(story: Story, key: string) {
  const c = story.args[key];
  return c?.control === "select" ? c.options : [];
}
