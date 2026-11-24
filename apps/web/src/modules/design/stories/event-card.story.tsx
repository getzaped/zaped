import {
  RiArrowDownSLine,
  RiBriefcase4Line,
  RiCalendar2Line,
  RiCheckLine,
  RiCloseLine,
  RiDeleteBin6Line,
  RiFileTextLine,
  RiGroupLine,
  RiListCheck3,
  RiLockLine,
  RiMapPinLine,
  RiNotification3Line,
  RiPencilLine,
  RiRepeatLine,
  RiTimeLine,
  RiUserAddLine,
  RiVidiconFill,
  RiVidiconLine,
} from "@remixicon/react";
import { Avatar, AvatarFallback } from "@zaped/ui/components/avatar";
import { Button } from "@zaped/ui/components/button";
import { Checkbox } from "@zaped/ui/components/checkbox";
import { ChipSwatch } from "@zaped/ui/components/chip";
import { EventBlockDot } from "@zaped/ui/components/event-block";
import {
  EventCard,
  EventCardActions,
  EventCardBar,
  EventCardFooter,
  EventCardGuest,
  EventCardGuests,
  EventCardHeader,
  EventCardHeading,
  EventCardRow,
  EventCardRowContent,
  EventCardRsvp,
  EventCardTime,
  EventCardTitle,
} from "@zaped/ui/components/event-card";
import {
  EventComposer,
  EventComposerDescription,
  EventComposerFooter,
  EventComposerHeader,
  EventComposerInput,
  EventComposerOption,
  EventComposerRow,
  EventComposerTitle,
  EventComposerValue,
} from "@zaped/ui/components/event-composer";
import { Kbd } from "@zaped/ui/components/kbd";
import { Tabs, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";

import { defineStory } from "../lib/story";

const surface = "rounded-[20px] bg-popover shadow-md inset-ring inset-ring-border";

const guests = [
  { initials: "SL", name: "Sam Lee", color: "orange", rsvp: "yes" },
  { initials: "JK", name: "Jo Kim", color: "green", rsvp: "maybe" },
  { initials: "RP", name: "Ria Patel", color: "pink", rsvp: "no" },
] as const;

export const eventCardStory = defineStory({
  id: "event-card",
  title: "Event card",
  group: "Compounds",
  description:
    "Opens beside the event you click, inside a Popover. A colour bar and title with edit, delete and close; info rows with icons; guests with their replies; and a footer to answer or, for a time-blocked task, to unschedule or mark it done.",
  args: {
    kind: { control: "select", options: ["event", "task", "simple"], default: "event" },
  },
  render: (a) => {
    const task = a.kind === "task";
    return (
      <div className={`w-90 p-5 ${surface}`}>
        <EventCard>
          <EventCardHeader>
            <EventCardBar color="var(--color-blue-500)" />
            <EventCardHeading>
              <EventCardTitle>
                {task && <EventBlockDot color="var(--color-blue-500)" />}
                {task ? "Pitch deck" : "Pricing review"}
              </EventCardTitle>
              <EventCardTime>
                {task ? "Thu 12 Nov · 14:00 – 15:30" : "Thu 12 Nov · 11:00 – 12:00"}
              </EventCardTime>
            </EventCardHeading>
            <EventCardActions>
              <Button variant="ghost" size="icon-xs" aria-label="Edit">
                <RiPencilLine />
              </Button>
              <Button variant="ghost" size="icon-xs" aria-label="Delete">
                <RiDeleteBin6Line />
              </Button>
              <Button variant="ghost" size="icon-xs" aria-label="Close">
                <RiCloseLine />
              </Button>
            </EventCardActions>
          </EventCardHeader>
          {a.kind === "event" && (
            <>
              <Button size="sm" className="w-full">
                <RiVidiconFill data-icon="inline-start" />
                Join Google Meet
                <Kbd>J</Kbd>
              </Button>
              <EventCardRow>
                <RiMapPinLine />
                <EventCardRowContent>Room 4B, 2nd floor</EventCardRowContent>
              </EventCardRow>
              <EventCardRow>
                <RiGroupLine />
                <EventCardRowContent>
                  4 people · 2 yes, 1 maybe
                  <EventCardGuests>
                    {guests.map((g) => (
                      <EventCardGuest key={g.name}>
                        <Avatar size="xs" color={g.color}>
                          <AvatarFallback>{g.initials}</AvatarFallback>
                        </Avatar>
                        {g.name}
                        <EventCardRsvp status={g.rsvp} />
                      </EventCardGuest>
                    ))}
                  </EventCardGuests>
                </EventCardRowContent>
              </EventCardRow>
              <EventCardRow>
                <RiFileTextLine />
                <EventCardRowContent className="text-muted-foreground">
                  Agree the new tiers before the launch email goes out.
                </EventCardRowContent>
              </EventCardRow>
            </>
          )}
          {task ? (
            <EventCardRow>
              <RiListCheck3 />
              <EventCardRowContent>
                <ChipSwatch className="mr-1.5 inline-block bg-blue-base" />
                Work · 1.5h estimate
              </EventCardRowContent>
            </EventCardRow>
          ) : (
            <EventCardRow>
              <RiCalendar2Line />
              <EventCardRowContent>
                <ChipSwatch className="mr-1.5 inline-block bg-blue-base" />
                Work · <span className="text-subtle-foreground">alex@acme.co</span>
              </EventCardRowContent>
            </EventCardRow>
          )}
          {a.kind === "event" && (
            <EventCardFooter>
              <span className="text-xs text-muted-foreground">Going?</span>
              <Tabs defaultValue="yes">
                <TabsList>
                  <TabsTrigger value="yes">Yes</TabsTrigger>
                  <TabsTrigger value="no">No</TabsTrigger>
                  <TabsTrigger value="maybe">Maybe</TabsTrigger>
                </TabsList>
              </Tabs>
            </EventCardFooter>
          )}
          {task && (
            <EventCardFooter>
              <Button variant="outline" size="xs">
                Unschedule
              </Button>
              <Button size="xs">
                <RiCheckLine data-icon="inline-start" />
                Mark done
              </Button>
            </EventCardFooter>
          )}
        </EventCard>
      </div>
    );
  },
  code: () =>
    [
      '<PopoverContent className="w-90">',
      "  <EventCard>",
      "    <EventCardHeader>",
      '      <EventCardBar color="var(--color-blue-500)" />',
      "      <EventCardHeading>",
      "        <EventCardTitle>Pricing review</EventCardTitle>",
      "        <EventCardTime>Thu 12 Nov · 11:00 – 12:00</EventCardTime>",
      "      </EventCardHeading>",
      "      <EventCardActions>…</EventCardActions>",
      "    </EventCardHeader>",
      "    <EventCardRow><RiMapPinLine /><EventCardRowContent>Room 4B</EventCardRowContent></EventCardRow>",
      "    <EventCardFooter>…</EventCardFooter>",
      "  </EventCard>",
      "</PopoverContent>",
    ].join("\n"),
});

export const eventComposerStory = defineStory({
  id: "event-composer",
  title: "Event composer",
  group: "Compounds",
  description:
    "The form the toolbar grows into when you create an event: title and description, rows for guests, place and time, and a footer with the calendar, call, privacy, reminder and busy status.",
  args: {
    title: { control: "text", default: "Pricing review" },
  },
  render: (a) => (
    <div className={`overflow-hidden rounded-[18px] ${surface}`}>
      <EventComposer onSubmit={(e) => e.preventDefault()}>
        <EventComposerHeader>
          <EventComposerTitle defaultValue={String(a.title)} />
          <EventComposerDescription />
        </EventComposerHeader>
        <EventComposerRow>
          <RiUserAddLine />
          <EventComposerInput placeholder="Add guests" />
          <Button size="xs" type="submit">
            Create event
            <Kbd>⏎</Kbd>
          </Button>
        </EventComposerRow>
        <EventComposerRow>
          <RiMapPinLine />
          <EventComposerInput placeholder="Add location or call" />
        </EventComposerRow>
        <EventComposerRow>
          <RiTimeLine />
          <EventComposerValue>Thu 12 Nov · 14:00 – 15:00</EventComposerValue>
          <EventComposerOption>
            <Checkbox />
            All day
          </EventComposerOption>
          <EventComposerOption>
            <RiRepeatLine />
            Repeat
          </EventComposerOption>
        </EventComposerRow>
        <EventComposerFooter>
          <Button variant="ghost">
            <ChipSwatch className="size-2.5 rounded-full bg-blue-base" />
            Work
            <RiArrowDownSLine data-icon="inline-end" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Add video call">
            <RiVidiconLine />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Private">
            <RiLockLine />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Reminder">
            <RiNotification3Line />
          </Button>
          <Button variant="ghost">
            <RiBriefcase4Line data-icon="inline-start" />
            Busy
          </Button>
          <span className="flex-1" />
          <Button variant="ghost" size="icon" aria-label="Cancel">
            <RiCloseLine />
          </Button>
        </EventComposerFooter>
      </EventComposer>
    </div>
  ),
  code: () =>
    [
      "<EventComposer>",
      "  <EventComposerHeader>",
      "    <EventComposerTitle />",
      "    <EventComposerDescription />",
      "  </EventComposerHeader>",
      '  <EventComposerRow><RiUserAddLine /><EventComposerInput placeholder="Add guests" /></EventComposerRow>',
      "  <EventComposerFooter>…</EventComposerFooter>",
      "</EventComposer>",
    ].join("\n"),
});
