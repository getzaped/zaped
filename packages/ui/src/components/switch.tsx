import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@zaped/ui/lib/utils";

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer group/switch relative inline-flex h-5 w-8 shrink-0 cursor-pointer items-start p-1 outline-none",
        "before:pointer-events-none before:absolute before:inset-0.5 before:rounded-full before:bg-input before:transition before:duration-200 before:ease-out",
        "hover:before:bg-input-hover focus-visible:before:bg-input-hover active:before:bg-input",
        "data-checked:before:bg-brand data-checked:hover:before:bg-brand-darker data-checked:active:before:bg-brand",
        "data-disabled:pointer-events-none data-disabled:p-[5px] data-disabled:before:bg-background data-disabled:before:inset-ring data-disabled:before:inset-ring-border",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "pointer-events-none relative block size-3 rounded-full transition-transform duration-200 ease-out group-active/switch:scale-[.833] data-checked:translate-x-3",
          "before:absolute before:inset-0 before:rounded-full before:bg-white before:[mask:radial-gradient(circle_farthest-side_at_50%_50%,#0000_1.95px,#000_2.05px_100%)]",
          "after:absolute after:inset-0 after:rounded-full after:shadow-switch-thumb",
          "group-data-disabled/switch:size-2.5 group-data-disabled/switch:bg-input group-data-disabled/switch:before:hidden group-data-disabled/switch:after:hidden",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
