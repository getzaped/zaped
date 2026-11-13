import {
  MonthGrid,
  MonthGridBody,
  MonthGridDate,
  MonthGridDay,
  MonthGridEvent,
  MonthGridEventTime,
  MonthGridEventTitle,
  MonthGridMore,
  MonthGridWeekday,
  MonthGridWeekdays,
} from "@zaped/ui/components/month-grid";
import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isWeekend,
  startOfMonth,
  startOfWeek,
} from "date-fns";

import { defineStory, type Args } from "../lib/story";

const MONTH = new Date(2026, 10, 1);
const TODAY = new Date(2026, 10, 13);
const VISIBLE = 2;

const DROP_DAY = 17;

const DRAGGED_TITLE = "Lunch with Sam";

const tone = (name: string) => `var(--color-${name}-500)`;

type Sample = { day: number; time: string; title: string; color: string; done?: boolean };

const samples: Sample[] = [
  { day: 2, time: "09:00", title: "Planning", color: "blue" },
  { day: 4, time: "14:00", title: "Design crit", color: "orange" },
  { day: 9, time: "10:00", title: "Review Priya's PR #482", color: "blue", done: true },
  { day: 13, time: "10:00", title: "Review Priya's PR #482", color: "blue" },
  { day: 13, time: "12:30", title: "Lunch with Sam", color: "pink" },
  { day: 13, time: "15:00", title: "Pitch deck", color: "purple" },
  { day: 13, time: "17:30", title: "Gym", color: "teal" },
  { day: 13, time: "19:00", title: "Call mum", color: "pink" },
  { day: 14, time: "14:00", title: "Draft pitch deck", color: "purple" },
  { day: 18, time: "11:00", title: "Dentist", color: "orange" },
  { day: 25, time: "16:00", title: "Retro", color: "blue" },
];

function Month({ a }: { a: Args }) {
  const weekStartsOn = a.startsOn === "Sunday" ? 0 : 1;
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(MONTH), { weekStartsOn }),
    end: endOfWeek(endOfMonth(MONTH), { weekStartsOn }),
  });
  const weekdays = days.slice(0, 7);

  return (
    <div className="h-150 w-215 overflow-hidden rounded-2xl shadow-md inset-ring inset-ring-border">
      <MonthGrid className="h-full">
        <MonthGridWeekdays>
          {weekdays.map((day) => (
            <MonthGridWeekday
              key={day.toISOString()}
              weekend={Boolean(a.weekends) && isWeekend(day)}
            >
              {format(day, "EEE")}
            </MonthGridWeekday>
          ))}
        </MonthGridWeekdays>
        <MonthGridBody>
          {days.map((day) => {
            const inMonth = isSameMonth(day, MONTH);
            const events = inMonth ? samples.filter((s) => s.day === day.getDate()) : [];
            return (
              <MonthGridDay
                key={day.toISOString()}
                outside={!inMonth}
                today={day.getTime() === TODAY.getTime()}
                weekend={Boolean(a.weekends) && isWeekend(day)}
                target={Boolean(a.dragging) && inMonth && day.getDate() === DROP_DAY}
              >
                <MonthGridDate>{format(day, "d")}</MonthGridDate>
                {events.slice(0, VISIBLE).map((event) => (
                  <MonthGridEvent
                    key={event.title + event.time}
                    color={tone(event.color)}
                    done={event.done}
                    dragging={Boolean(a.dragging) && event.title === DRAGGED_TITLE}
                  >
                    <MonthGridEventTime>{event.time}</MonthGridEventTime>
                    <MonthGridEventTitle>{event.title}</MonthGridEventTitle>
                  </MonthGridEvent>
                ))}
                {events.length > VISIBLE && (
                  <MonthGridMore>+{events.length - VISIBLE} more</MonthGridMore>
                )}
              </MonthGridDay>
            );
          })}
        </MonthGridBody>
      </MonthGrid>
    </div>
  );
}

export const monthGridStory = defineStory({
  id: "month-grid",
  title: "Month grid",
  group: "Compounds",
  description:
    "The month calendar: a weekday header and a week-per-row grid. Days outside the month are muted, today's date is a brand pill, weekends can be shaded, and each day lists one-line event chips with a colour dot, a time and a title, then '+N more'. While dragging, the day under the pointer gets a brand outline and the chip being moved is dimmed.",
  args: {
    startsOn: { control: "select", options: ["Monday", "Sunday"], default: "Monday" },
    weekends: { control: "boolean", default: true },
    dragging: { control: "boolean", default: false },
  },
  render: (a) => <Month a={a} />,
  code: () =>
    [
      '<MonthGrid className="h-full">',
      "  <MonthGridWeekdays>",
      "    <MonthGridWeekday>Mon</MonthGridWeekday>",
      "  </MonthGridWeekdays>",
      "  <MonthGridBody>",
      "    <MonthGridDay today>",
      "      <MonthGridDate>13</MonthGridDate>",
      '      <MonthGridEvent color="var(--color-teal-500)">',
      "        <MonthGridEventTime>17:30</MonthGridEventTime>",
      "        <MonthGridEventTitle>Gym</MonthGridEventTitle>",
      "      </MonthGridEvent>",
      "      <MonthGridMore>+2 more</MonthGridMore>",
      "    </MonthGridDay>",
      "  </MonthGridBody>",
      "</MonthGrid>",
    ].join("\n"),
});
