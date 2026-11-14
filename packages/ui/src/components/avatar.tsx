import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { AvatarCompanyIcon, AvatarUserIcon } from "@zaped/ui/components/avatar-placeholder";
import { cn } from "@zaped/ui/lib/utils";
import { createContext, useContext, type ComponentProps } from "react";

const tones = {
  gray: "bg-input text-gray-950",
  blue: "bg-blue-200 text-blue-950",
  orange: "bg-orange-200 text-orange-950",
  red: "bg-red-200 text-red-950",
  green: "bg-green-200 text-green-950",
  yellow: "bg-yellow-200 text-yellow-950",
  purple: "bg-purple-200 text-purple-950",
  sky: "bg-sky-200 text-sky-950",
  pink: "bg-pink-200 text-pink-950",
  teal: "bg-teal-200 text-teal-950",
} as const;

const sizes = {
  xs: {
    root: "size-5 text-xs",
    badge: "-right-1 scale-[.3125]",
    group: "-space-x-1",
    count: "text-2xs",
  },
  sm: {
    root: "size-6 text-xs",
    badge: "-right-1 scale-[.375]",
    group: "-space-x-1",
    count: "px-1.5 text-xs",
  },
  default: {
    root: "size-8 text-sm",
    badge: "-right-1.5 scale-50",
    group: "-space-x-1.5",
    count: "px-2 text-sm",
  },
  lg: {
    root: "size-10 text-base",
    badge: "-right-1.5 scale-[.5625]",
    group: "-space-x-3",
    count: "px-2.5 text-base",
  },
  xl: {
    root: "size-12 text-lg",
    badge: "-right-1.5 scale-[.625]",
    group: "-space-x-3",
    count: "text-lg",
  },
  "2xl": {
    root: "size-14 text-lg",
    badge: "-right-1.5 scale-75",
    group: "-space-x-3",
    count: "text-lg",
  },
  "3xl": {
    root: "size-16 text-2xl",
    badge: "-right-2 scale-[.875]",
    group: "-space-x-3",
    count: "text-2xl",
  },
  "4xl": { root: "size-18 text-2xl", badge: "-right-2", group: "-space-x-3", count: "text-2xl" },
  "5xl": { root: "size-20 text-2xl", badge: "-right-2", group: "-space-x-3", count: "text-2xl" },
} as const;

const statuses = {
  online: "bg-green-base",
  offline: "bg-gray-base",
  busy: "bg-red-base",
  away: "bg-yellow-base",
} as const;

type AvatarSize = keyof typeof sizes;

const AvatarSizeContext = createContext<AvatarSize | undefined>(undefined);

function Avatar({
  className,
  size,
  color = "gray",
  children,
  ...props
}: Omit<AvatarPrimitive.Root.Props, "color"> & {
  size?: AvatarSize;
  color?: keyof typeof tones;
}) {
  const inherited = useContext(AvatarSizeContext);
  const resolved = size ?? inherited ?? "default";

  return (
    <AvatarSizeContext.Provider value={resolved}>
      <AvatarPrimitive.Root
        data-slot="avatar"
        data-size={resolved}
        className={cn(
          "relative flex shrink-0 rounded-full font-medium uppercase select-none",
          sizes[resolved].root,
          tones[color],
          className,
        )}
        {...props}
      >
        {children}
      </AvatarPrimitive.Root>
    </AvatarSizeContext.Provider>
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

function AvatarFallback({
  className,
  placeholder = "user",
  children,
  ...props
}: AvatarPrimitive.Fallback.Props & { placeholder?: "user" | "company" }) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center overflow-hidden rounded-full",
        className,
      )}
      {...props}
    >
      {children ??
        (placeholder === "company" ? (
          <AvatarCompanyIcon className="size-full" />
        ) : (
          <AvatarUserIcon className="size-full" />
        ))}
    </AvatarPrimitive.Fallback>
  );
}

function AvatarBadge({
  className,
  status = "online",
  position = "bottom",
  children,
  ...props
}: ComponentProps<"span"> & {
  status?: keyof typeof statuses;
  position?: "top" | "bottom";
}) {
  const size = useContext(AvatarSizeContext) ?? "default";

  return (
    <span
      data-slot="avatar-badge"
      data-position={position}
      className={cn(
        "absolute z-10 flex size-8 items-center justify-center drop-shadow-[0_2px_4px_#1b1c1d0a]",
        "data-[position=bottom]:bottom-0 data-[position=bottom]:origin-bottom-right data-[position=top]:top-0 data-[position=top]:origin-top-right",
        sizes[size].badge,
        className,
      )}
      {...props}
    >
      {children ?? (
        <span
          data-slot="avatar-status"
          className={cn(
            "box-content size-3 rounded-full border-4 border-background",
            statuses[status],
          )}
        />
      )}
    </span>
  );
}

function AvatarGroup({
  className,
  size = "default",
  children,
  ...props
}: ComponentProps<"div"> & { size?: AvatarSize }) {
  return (
    <AvatarSizeContext.Provider value={size}>
      <div
        data-slot="avatar-group"
        className={cn(
          "flex *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background",
          sizes[size].group,
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </AvatarSizeContext.Provider>
  );
}

function AvatarGroupCount({ className, ...props }: ComponentProps<"div">) {
  const size = useContext(AvatarSizeContext) ?? "default";

  return (
    <div
      data-slot="avatar-group-count"
      className={cn(
        "relative flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ring-2 ring-background [&>svg]:size-[50%]",
        sizes[size].root,
        className,
      )}
      {...props}
    />
  );
}

function AvatarGroupCompact({
  className,
  size = "default",
  variant = "default",
  children,
  ...props
}: ComponentProps<"div"> & {
  size?: "sm" | "default" | "lg";
  variant?: "default" | "stroke";
}) {
  return (
    <AvatarSizeContext.Provider value={size}>
      <div
        data-slot="avatar-group-compact"
        data-variant={variant}
        className={cn(
          "flex w-max items-center rounded-full bg-background p-0.5 shadow-xs data-[variant=stroke]:inset-ring data-[variant=stroke]:inset-ring-border",
          "*:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background [&>[data-slot=avatar]+[data-slot=avatar]]:-ml-0.5",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </AvatarSizeContext.Provider>
  );
}

function AvatarGroupCompactCount({ className, ...props }: ComponentProps<"span">) {
  const size = useContext(AvatarSizeContext) ?? "default";

  return (
    <span
      data-slot="avatar-group-compact-count"
      className={cn("text-muted-foreground", sizes[size].count, className)}
      {...props}
    />
  );
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupCount,
  AvatarGroupCompact,
  AvatarGroupCompactCount,
};
