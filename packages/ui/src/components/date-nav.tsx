import { RiArrowDownSLine, RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@zaped/ui/components/button";
import { ButtonGroup } from "@zaped/ui/components/button-group";
import { Calendar } from "@zaped/ui/components/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@zaped/ui/components/popover";
import { Tabs, TabsList, TabsTrigger } from "@zaped/ui/components/tabs";
import { cn } from "@zaped/ui/lib/utils";
import { addDays, addMonths, addWeeks, format } from "date-fns";
import { useState, type ComponentProps } from "react";

type DateNavViewName = "day" | "week" | "month";

const step = {
  day: (d: Date, n: number) => addDays(d, n),
  week: (d: Date, n: number) => addWeeks(d, n),
  month: (d: Date, n: number) => addMonths(d, n),
} as const;

const labels: Record<DateNavViewName, string> = { day: "Day", week: "Week", month: "Month" };

function DateNavTitle({
  date,
  onDateChange,
  view,
  weekStartsOn,
  today,
}: {
  date: Date;
  onDateChange: (date: Date) => void;
  view: DateNavViewName;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  today?: Date;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        data-slot="date-nav-title"
        render={<Button variant="ghost" className="px-2 text-lg text-foreground" />}
      >
        {format(date, "MMMM yyyy")}
        <RiArrowDownSLine />
      </PopoverTrigger>
      <PopoverContent align="start" showArrow={false} sideOffset={8} className="p-1">
        <Calendar
          size="sm"
          mode="single"
          selected={date}
          defaultMonth={date}
          today={today}
          weekStartsOn={weekStartsOn}
          weekBand={view === "week" ? date : undefined}
          onSelect={(d) => {
            if (!d) return;
            onDateChange(d);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function DateNavPager({
  onPrevious,
  onToday,
  onNext,
  view,
}: {
  onPrevious: () => void;
  onToday: () => void;
  onNext: () => void;
  view: DateNavViewName;
}) {
  return (
    <ButtonGroup data-slot="date-nav-pager">
      <Button variant="outline" size="icon-sm" aria-label={`Previous ${view}`} onClick={onPrevious}>
        <RiArrowLeftSLine />
      </Button>
      <Button variant="outline" size="sm" onClick={onToday}>
        Today
      </Button>
      <Button variant="outline" size="icon-sm" aria-label={`Next ${view}`} onClick={onNext}>
        <RiArrowRightSLine />
      </Button>
    </ButtonGroup>
  );
}

function DateNavView({
  view,
  views,
  onViewChange,
}: {
  view: DateNavViewName;
  views: DateNavViewName[];
  onViewChange: (view: DateNavViewName) => void;
}) {
  return (
    <Tabs
      data-slot="date-nav-view"
      value={view}
      onValueChange={(v) => onViewChange(v as DateNavViewName)}
    >
      <TabsList>
        {views.map((v) => (
          <TabsTrigger key={v} value={v}>
            {labels[v]}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}

function DateNav({
  className,
  date,
  onDateChange,
  view,
  onViewChange,
  views = ["day", "week"],
  weekStartsOn = 1,
  today,
  ...props
}: Omit<ComponentProps<"div">, "children"> & {
  date: Date;
  onDateChange: (date: Date) => void;
  view: DateNavViewName;
  onViewChange: (view: DateNavViewName) => void;
  views?: DateNavViewName[];
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  today?: Date;
}) {
  return (
    <div data-slot="date-nav" className={cn("flex items-center gap-2", className)} {...props}>
      <DateNavTitle
        date={date}
        onDateChange={onDateChange}
        view={view}
        weekStartsOn={weekStartsOn}
        today={today}
      />
      <div className="ml-auto flex items-center gap-2">
        <DateNavPager
          view={view}
          onPrevious={() => onDateChange(step[view](date, -1))}
          onToday={() => onDateChange(today ?? new Date())}
          onNext={() => onDateChange(step[view](date, 1))}
        />
        {views.length > 1 && <DateNavView view={view} views={views} onViewChange={onViewChange} />}
      </div>
    </div>
  );
}

export { DateNav, DateNavPager, DateNavTitle, DateNavView, type DateNavViewName };
