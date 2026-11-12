import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@zaped/ui/lib/utils";

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default";
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 cursor-pointer items-center rounded-full bg-input p-0.5 outline-none transition duration-200 ease-out after:absolute after:-inset-x-3 after:-inset-y-2",
        "hover:bg-input-hover focus-visible:shadow-focus data-checked:bg-brand data-checked:hover:bg-brand-darker",
        "data-[size=default]:h-4 data-[size=default]:w-7 data-[size=sm]:h-3.5 data-[size=sm]:w-6",
        "data-disabled:pointer-events-none data-disabled:bg-background data-disabled:p-[3px] data-disabled:inset-ring data-disabled:inset-ring-border data-checked:data-disabled:bg-background",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none relative block rounded-full transition-[translate,scale] duration-200 ease-out group-active/switch:scale-[.833]",
          "before:absolute before:inset-0 before:rounded-full before:bg-white before:[mask:radial-gradient(circle_farthest-side_at_50%_50%,#0000_1.95px,#000_2.05px_100%)]",
          "after:absolute after:inset-0 after:rounded-full after:shadow-switch-thumb",
          "group-data-[size=default]/switch:size-3 group-data-[size=sm]/switch:size-2.5",
          "group-data-[size=default]/switch:data-checked:translate-x-3 group-data-[size=sm]/switch:data-checked:translate-x-2.5",
          "group-data-disabled/switch:size-2.5 group-data-disabled/switch:bg-input group-data-disabled/switch:before:hidden group-data-disabled/switch:after:hidden",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
