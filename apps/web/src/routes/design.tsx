import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { DesignPage } from "@/modules/design";

export const Route = createFileRoute("/design")({
  validateSearch: z.object({
    c: z.string().catch("typography"),
    theme: z.enum(["light", "dark"]).catch("light"),
    a: z
      .record(z.string(), z.union([z.string(), z.boolean()]))
      .optional()
      .catch(undefined),
  }),
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  component: DesignPage,
});
