import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@zaped/ui/lib/utils";

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer group/switch block h-5 w-8 shrink-0 cursor-pointer p-0.5 outline-none data-disabled:pointer-events-none",
        className,
      )}
      {...props}
    >
      <span
        data-slot="switch-track"
        className={cn(
          "block h-4 w-7 rounded-full bg-input p-0.5 transition duration-200 ease-out",
          "group-hover/switch:bg-input-hover group-focus-visible/switch:bg-input-hover group-active/switch:bg-input",
          "group-data-checked/switch:bg-brand group-hover/switch:group-data-checked/switch:bg-brand-darker group-active/switch:group-data-checked/switch:bg-brand",
          "group-data-disabled/switch:bg-background group-data-disabled/switch:p-[3px] group-data-disabled/switch:inset-ring group-data-disabled/switch:inset-ring-border group-data-disabled/switch:group-data-checked/switch:bg-background",
        )}
      >
        <SwitchPrimitive.Thumb
          data-slot="switch-thumb"
          className={cn(
            "pointer-events-none relative block size-3 rounded-full transition-transform duration-200 ease-out group-active/switch:scale-[.833] data-checked:translate-x-3",
            "before:absolute before:inset-0 before:rounded-full before:bg-white before:[mask:radial-gradient(circle_farthest-side_at_50%_50%,#0000_1.95px,#000_2.05px_100%)]",
            "after:absolute after:inset-0 after:rounded-full after:shadow-switch-thumb",
            "group-data-disabled/switch:size-2.5 group-data-disabled/switch:scale-100 group-data-disabled/switch:bg-input group-data-disabled/switch:before:hidden group-data-disabled/switch:after:hidden",
          )}
        />
      </span>
    </SwitchPrimitive.Root>
  );
}

export { Switch };
