import { Button } from "@zaped/ui/components/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@zaped/ui/components/dialog";

import { defineStory } from "../lib/story";

export const dialogStory = defineStory({
  id: "dialog",
  title: "Dialog",
  group: "Primitives",
  description:
    "shadcn's Dialog on base-ui: a 400px card with 20px corners over a blurred overlay. A bordered header with title and description, a body, and a footer for actions.",
  args: {
    close: { control: "boolean", default: true },
    open: { control: "boolean", default: false },
  },
  render: (a, theme) => (
    <Dialog key={String(a.open)} defaultOpen={Boolean(a.open)}>
      <DialogTrigger render={<Button variant="outline" color="destructive" />}>
        Delete list
      </DialogTrigger>
      <DialogContent className={theme} showCloseButton={Boolean(a.close)}>
        <DialogHeader>
          <DialogTitle>Delete “Work”?</DialogTitle>
          <DialogDescription>This removes the list and its 12 tasks.</DialogDescription>
        </DialogHeader>
        <DialogBody className="text-muted-foreground">
          Scheduled blocks stay on your calendar. You can undo this for 10 seconds.
        </DialogBody>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" size="sm" />}>Cancel</DialogClose>
          <Button color="destructive" size="sm">
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
  code: (a) =>
    [
      "<Dialog>",
      '  <DialogTrigger render={<Button variant="outline" color="destructive" />}>Delete list</DialogTrigger>',
      `  <DialogContent${a.close ? "" : " showCloseButton={false}"}>`,
      "    <DialogHeader>",
      "      <DialogTitle>Delete “Work”?</DialogTitle>",
      "      <DialogDescription>This removes the list and its 12 tasks.</DialogDescription>",
      "    </DialogHeader>",
      "    <DialogBody>…</DialogBody>",
      "    <DialogFooter>",
      '      <DialogClose render={<Button variant="outline" size="sm" />}>Cancel</DialogClose>',
      '      <Button color="destructive" size="sm">Delete</Button>',
      "    </DialogFooter>",
      "  </DialogContent>",
      "</Dialog>",
    ].join("\n"),
});
