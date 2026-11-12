import { RiSearch2Line } from "@remixicon/react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import { Kbd } from "@zaped/ui/components/kbd";
import type { ComponentProps } from "react";

function SearchField({
  className,
  size = "default",
  shortcut,
  ...props
}: Omit<ComponentProps<"input">, "size"> & {
  size?: "sm" | "default";
  shortcut?: string;
}) {
  return (
    <InputGroup data-slot="search-field" size={size} className={className}>
      <InputGroupAddon>
        <RiSearch2Line />
      </InputGroupAddon>
      <InputGroupInput role="searchbox" enterKeyHint="search" autoComplete="off" {...props} />
      {shortcut && (
        <InputGroupAddon align="inline-end">
          <Kbd>{shortcut}</Kbd>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}

export { SearchField };
