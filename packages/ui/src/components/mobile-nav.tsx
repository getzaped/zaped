import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

const frosted =
  "shadow-md inset-ring inset-ring-border backdrop-blur-xl backdrop-saturate-150 bg-[color:color-mix(in_srgb,var(--background)_82%,transparent)]";

const press = "transition duration-200 ease-out active:scale-[.94]";

function MobileNav({ className, ...props }: ComponentProps<"nav">) {
  return (
    <nav data-slot="mobile-nav" className={cn("flex items-center gap-2.5", className)} {...props} />
  );
}

function MobileNavBar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="mobile-nav-bar"
      className={cn("flex h-15 min-w-0 flex-1 items-center rounded-full p-1.5", frosted, className)}
      {...props}
    />
  );
}

function MobileNavItem({
  className,
  tone = "default",
  type = "button",
  ...props
}: ComponentProps<"button"> & { tone?: "default" | "ai" }) {
  return (
    <button
      data-slot="mobile-nav-item"
      data-tone={tone}
      type={type}
      className={cn(
        "flex h-12 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-px rounded-full text-[10px] font-medium text-subtle-foreground outline-none select-none focus-visible:shadow-focus aria-[current=page]:bg-muted aria-[current=page]:text-foreground data-[tone=ai]:text-purple-base [&>svg]:size-5.5",
        press,
        className,
      )}
      {...props}
    />
  );
}

function MobileNavAction({
  className,
  size = "default",
  tone = "default",
  type = "button",
  ...props
}: ComponentProps<"button"> & { size?: "default" | "sm"; tone?: "default" | "ai" }) {
  return (
    <button
      data-slot="mobile-nav-action"
      data-size={size}
      data-tone={tone}
      type={type}
      className={cn(
        "grid size-15 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-md outline-none select-none focus-visible:shadow-focus data-[size=sm]:size-13 data-[tone=ai]:bg-purple-base data-[tone=ai]:text-white [&>svg]:size-6.5 data-[size=sm]:[&>svg]:size-5.5",
        press,
        className,
      )}
      {...props}
    />
  );
}

function MobileDockField({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="mobile-dock-field"
      className={cn(
        "flex h-13 min-w-0 flex-1 items-center gap-2 rounded-full pr-2 pl-4.5 text-subtle-foreground [&>svg]:size-5 [&>svg]:shrink-0",
        frosted,
        className,
      )}
      {...props}
    />
  );
}

function MobileDockInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="mobile-dock-input"
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-subtle-foreground",
        className,
      )}
      {...props}
    />
  );
}

export {
  MobileDockField,
  MobileDockInput,
  MobileNav,
  MobileNavAction,
  MobileNavBar,
  MobileNavItem,
};
