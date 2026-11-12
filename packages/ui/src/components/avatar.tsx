import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cn } from "@zaped/ui/lib/utils";
import type { ComponentProps } from "react";

type AvatarColor =
  | "gray"
  | "blue"
  | "orange"
  | "red"
  | "green"
  | "yellow"
  | "purple"
  | "sky"
  | "pink"
  | "teal";

function Avatar({
  className,
  size = "default",
  color = "gray",
  ...props
}: Omit<AvatarPrimitive.Root.Props, "color"> & {
  size?: "xs" | "sm" | "default" | "lg";
  color?: AvatarColor;
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      data-color={color}
      className={cn(
        "group/avatar relative flex shrink-0 rounded-full select-none data-[size=xs]:size-5 data-[size=sm]:size-6 data-[size=default]:size-8 data-[size=lg]:size-10",
        className,
      )}
      {...props}
    />
  );
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full rounded-full object-cover", className)}
      {...props}
    />
  );
}

function AvatarFallback({ className, ...props }: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full font-medium uppercase",
        "group-data-[size=xs]/avatar:text-[11px] group-data-[size=xs]/avatar:leading-none group-data-[size=sm]/avatar:text-xs group-data-[size=default]/avatar:text-sm group-data-[size=lg]/avatar:text-base",
        "group-data-[color=gray]/avatar:bg-gray-light group-data-[color=gray]/avatar:text-gray-dark",
        "group-data-[color=blue]/avatar:bg-blue-light group-data-[color=blue]/avatar:text-blue-dark",
        "group-data-[color=orange]/avatar:bg-orange-light group-data-[color=orange]/avatar:text-orange-dark",
        "group-data-[color=red]/avatar:bg-red-light group-data-[color=red]/avatar:text-red-dark",
        "group-data-[color=green]/avatar:bg-green-light group-data-[color=green]/avatar:text-green-dark",
        "group-data-[color=yellow]/avatar:bg-yellow-light group-data-[color=yellow]/avatar:text-yellow-dark",
        "group-data-[color=purple]/avatar:bg-purple-light group-data-[color=purple]/avatar:text-purple-dark",
        "group-data-[color=sky]/avatar:bg-sky-light group-data-[color=sky]/avatar:text-sky-dark",
        "group-data-[color=pink]/avatar:bg-pink-light group-data-[color=pink]/avatar:text-pink-dark",
        "group-data-[color=teal]/avatar:bg-teal-light group-data-[color=teal]/avatar:text-teal-dark",
        className,
      )}
      {...props}
    />
  );
}

function AvatarBadge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        "absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-green-base text-white ring-2 ring-background select-none",
        "group-data-[size=xs]/avatar:size-1.5 group-data-[size=xs]/avatar:[&>svg]:hidden",
        "group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden",
        "group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2",
        "group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "group/avatar-group flex -space-x-1.5 has-data-[size=xs]:-space-x-1 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroupCount({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground ring-2 ring-background tabular-nums",
        "group-has-data-[size=xs]/avatar-group:size-5 group-has-data-[size=xs]/avatar-group:text-[11px] group-has-data-[size=sm]/avatar-group:size-6 group-has-data-[size=lg]/avatar-group:size-10 group-has-data-[size=lg]/avatar-group:text-sm",
        "[&>svg]:size-4 group-has-data-[size=xs]/avatar-group:[&>svg]:size-3 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarBadge };
