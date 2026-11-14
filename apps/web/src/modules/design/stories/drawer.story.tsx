import { Button } from "@zaped/ui/components/button";
import { Checkbox } from "@zaped/ui/components/checkbox";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@zaped/ui/components/drawer";
import { Field, FieldGroup, FieldLabel } from "@zaped/ui/components/field";
import { Input } from "@zaped/ui/components/input";
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle } from "@zaped/ui/components/item";

import { defineStory } from "../lib/story";

const directions = { bottom: "down", top: "up", right: "right", left: "left" } as const;

const tasks = Array.from({ length: 20 }, (_, i) => `Task ${i + 1}`);

export const drawerStory = defineStory({
  id: "drawer",
  title: "Drawer",
  group: "Primitives",
  description:
    "shadcn's Drawer on base-ui: swipe to dismiss, snap points and stacking built in. Bottom is the mobile sheet with a grab pill; left and right are 400px side panels.",
  args: {
    side: { control: "select", options: ["bottom", "right", "left", "top"], default: "bottom" },
    content: { control: "select", options: ["event", "list"], default: "event" },
    close: { control: "boolean", default: true },
    open: { control: "boolean", default: false },
  },
  render: (a, theme) => (
    <Drawer
      key={`${a.side}-${a.content}-${a.open}`}
      swipeDirection={directions[a.side as keyof typeof directions]}
      defaultOpen={Boolean(a.open)}
    >
      <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>
      <DrawerContent className={theme} showCloseButton={Boolean(a.close)}>
        <DrawerHeader>
          <DrawerTitle>{a.content === "event" ? "New event" : "Inbox"}</DrawerTitle>
          <DrawerDescription>
            {a.content === "event" ? "Thu 12 Nov · 13:00 – 13:30" : "20 tasks, none scheduled"}
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          {a.content === "event" ? (
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="drawer-title">Title</FieldLabel>
                <Input id="drawer-title" defaultValue="Pricing review" />
              </Field>
              <Field>
                <FieldLabel htmlFor="drawer-where">Where</FieldLabel>
                <Input id="drawer-where" placeholder="Add a place or link" />
              </Field>
            </FieldGroup>
          ) : (
            <ItemGroup className="gap-0">
              {tasks.map((t) => (
                <Item key={t} size="sm">
                  <ItemMedia>
                    <Checkbox aria-label="Done" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{t}</ItemTitle>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          )}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
          <Button>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
  code: (a) =>
    [
      `<Drawer${a.side !== "bottom" ? ` swipeDirection="${directions[a.side as keyof typeof directions]}"` : ""}>`,
      '  <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>',
      `  <DrawerContent${a.close ? " showCloseButton" : ""}>`,
      "    <DrawerHeader>",
      "      <DrawerTitle>New event</DrawerTitle>",
      "      <DrawerDescription>Thu 12 Nov · 13:00 – 13:30</DrawerDescription>",
      "    </DrawerHeader>",
      "    <DrawerBody>…</DrawerBody>",
      "    <DrawerFooter>",
      '      <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>',
      "      <Button>Save</Button>",
      "    </DrawerFooter>",
      "  </DrawerContent>",
      "</Drawer>",
    ].join("\n"),
});
