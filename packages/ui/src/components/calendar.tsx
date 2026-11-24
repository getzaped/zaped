import { RiArrowDownSLine, RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { buttonVariants } from "@zaped/ui/components/button";
import { cn } from "@zaped/ui/lib/utils";
import { endOfWeek, startOfWeek } from "date-fns";
import { useEffect, useRef, type ComponentProps } from "react";
import { DayPicker, getDefaultClassNames, type DayButton, type Locale } from "react-day-picker";

const sizes = {
  default: {
    root: "p-5 text-sm [--cell:--spacing(10)] [--gap:--spacing(2)]",
    caption: "h-9 justify-center rounded-lg bg-muted text-muted-foreground",
    nav: "inset-x-1 top-1 justify-between",
    navButton: buttonVariants({ variant: "outline", size: "icon-xs" }),
  },
  sm: {
    root: "p-1 text-xs [--cell:--spacing(7)] [--gap:--spacing(1.5)]",
    caption: "h-7 justify-start px-1 text-foreground",
    nav: "top-0 right-0 justify-end gap-0.5",
    navButton: buttonVariants({ variant: "ghost", size: "icon-xs" }),
  },
} as const;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  size = "default",
  weekBand,
  locale,
  formatters,
  components,
  modifiers,
  modifiersClassNames,
  weekStartsOn,
  ...props
}: ComponentProps<typeof DayPicker> & {
  size?: keyof typeof sizes;
  weekBand?: Date;
}) {
  const defaults = getDefaultClassNames();
  const s = sizes[size];

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      captionLayout={captionLayout}
      locale={locale}
      weekStartsOn={weekStartsOn}
      className={cn("group/calendar w-fit [--td:calc(var(--cell)+var(--gap))]", s.root, className)}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString(locale?.code, { month: "short" }),
        ...formatters,
      }}
      modifiers={{
        ...(weekBand && {
          band: {
            from: startOfWeek(weekBand, { weekStartsOn }),
            to: endOfWeek(weekBand, { weekStartsOn }),
          },
        }),
        ...modifiers,
      }}
      modifiersClassNames={{
        band: "bg-muted first:rounded-l-lg last:rounded-r-lg",
        ...modifiersClassNames,
      }}
      classNames={{
        root: cn("w-fit", defaults.root),
        months: cn("relative flex gap-5", defaults.months),
        month: cn("flex flex-col gap-2", defaults.month),
        nav: cn("absolute flex items-center", s.nav, defaults.nav),
        button_previous: cn(
          s.navButton,
          "aria-disabled:pointer-events-none aria-disabled:text-disabled-foreground",
          defaults.button_previous,
        ),
        button_next: cn(
          s.navButton,
          "aria-disabled:pointer-events-none aria-disabled:text-disabled-foreground",
          defaults.button_next,
        ),
        month_caption: cn("flex items-center font-medium", s.caption, defaults.month_caption),
        dropdowns: cn("flex items-center gap-1.5", defaults.dropdowns),
        dropdown_root: cn("relative rounded-md", defaults.dropdown_root),
        dropdown: cn("absolute inset-0 bg-popover opacity-0", defaults.dropdown),
        caption_label: cn(
          "select-none",
          captionLayout !== "label" &&
            "flex items-center gap-1 [&>svg]:size-3.5 [&>svg]:text-subtle-foreground",
          defaults.caption_label,
        ),
        month_grid: cn("border-collapse", defaults.month_grid),
        weekdays: cn("flex", defaults.weekdays),
        weekday: cn(
          "flex h-6 w-(--td) items-center justify-center text-xs font-medium text-subtle-foreground select-none",
          defaults.weekday,
        ),
        week: cn("mt-(--gap) flex", defaults.week),
        week_number_header: cn("w-(--td) select-none", defaults.week_number_header),
        week_number: cn("text-xs text-subtle-foreground select-none", defaults.week_number),
        day: cn(
          "relative flex w-(--td) items-center justify-center p-0 text-center select-none",
          defaults.day,
        ),
        range_start: cn(
          "bg-linear-to-r from-transparent from-50% to-brand-lighter to-50% last:bg-none",
          defaults.range_start,
        ),
        range_middle: cn(
          "bg-brand-lighter first:rounded-l-lg last:rounded-r-lg",
          defaults.range_middle,
        ),
        range_end: cn(
          "bg-linear-to-l from-transparent from-50% to-brand-lighter to-50% first:bg-none",
          defaults.range_end,
        ),
        today: defaults.today,
        outside: defaults.outside,
        disabled: defaults.disabled,
        hidden: cn("invisible", defaults.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...rootProps }) => (
          <div
            data-slot="calendar"
            data-size={size}
            ref={rootRef}
            className={className}
            {...rootProps}
          />
        ),
        Chevron: ({ className, orientation, ...chevronProps }) => {
          const Icon =
            orientation === "left"
              ? RiArrowLeftSLine
              : orientation === "right"
                ? RiArrowRightSLine
                : RiArrowDownSLine;
          return <Icon className={cn("size-5", className)} {...chevronProps} />;
        },
        DayButton: (dayProps) => <CalendarDayButton locale={locale} {...dayProps} />,
        WeekNumber: ({ children, ...weekProps }) => (
          <td {...weekProps}>
            <div className="flex size-(--cell) items-center justify-center">{children}</div>
          </td>
        ),
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale,
  ...props
}: ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const ends = modifiers.range_start || modifiers.range_end;

  return (
    <button
      ref={ref}
      type="button"
      data-slot="calendar-day"
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={(modifiers.selected && !ends && !modifiers.range_middle) || undefined}
      data-range-end={ends || undefined}
      data-range-middle={modifiers.range_middle || undefined}
      data-today={(modifiers.today && !modifiers.selected) || undefined}
      data-outside={modifiers.outside || undefined}
      className={cn(
        "flex size-(--cell) cursor-pointer items-center justify-center rounded-lg font-medium text-muted-foreground tabular-nums outline-none transition duration-200 ease-out",
        "hover:bg-accent hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground",
        "data-outside:text-disabled-foreground data-today:text-brand",
        "group-data-[size=sm]/calendar:data-today:bg-brand group-data-[size=sm]/calendar:data-today:text-white",
        "data-selected-single:bg-brand data-selected-single:text-white data-range-end:bg-brand data-range-end:text-white",
        "data-range-middle:bg-transparent data-range-middle:text-brand",
        "disabled:pointer-events-none disabled:text-disabled-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Calendar, CalendarDayButton };
export type { DateRange } from "react-day-picker";
