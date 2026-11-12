import { RiSearch2Line } from "@remixicon/react";
import { Input } from "@zaped/ui/components/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@zaped/ui/components/input-group";
import { Kbd } from "@zaped/ui/components/kbd";

import { defineStory, type Args } from "../lib/story";

const grouped = (a: Args) => a.icon === "search" || a.kbd === "on";

export const inputStory = defineStory({
  id: "input",
  title: "Input",
  group: "Primitives",
  description:
    "shadcn's Input and InputGroup with AlignUI's field: white with a soft ring, grey on hover, a strong ring and halo on focus. Icons and key hints go in InputGroupAddon.",
  args: {
    state: { control: "select", options: ["default", "invalid", "disabled"], default: "default" },
    icon: { control: "select", options: ["none", "search"], default: "search" },
    kbd: { control: "select", options: ["off", "on"], default: "on" },
    placeholder: { control: "text", default: "Filter 6 calendars…" },
    value: { control: "text", default: "" },
  },
  render: (a) => {
    const common = {
      key: `${a.state}-${a.value}`,
      placeholder: String(a.placeholder),
      defaultValue: String(a.value),
      disabled: a.state === "disabled",
      "aria-invalid": a.state === "invalid" || undefined,
    };
    if (!grouped(a)) return <Input className="w-72" {...common} />;
    return (
      <InputGroup className="w-72">
        <InputGroupInput {...common} />
        {a.icon === "search" && (
          <InputGroupAddon>
            <RiSearch2Line />
          </InputGroupAddon>
        )}
        {a.kbd === "on" && (
          <InputGroupAddon align="inline-end">
            <Kbd>C</Kbd>
          </InputGroupAddon>
        )}
      </InputGroup>
    );
  },
  code: (a) => {
    const attrs = [
      `placeholder="${a.placeholder}"`,
      a.state === "invalid" && "aria-invalid",
      a.state === "disabled" && "disabled",
    ]
      .filter(Boolean)
      .join(" ");
    if (!grouped(a)) return `<Input ${attrs} />`;
    return [
      "<InputGroup>",
      `  <InputGroupInput ${attrs} />`,
      a.icon === "search" && "  <InputGroupAddon>\n    <RiSearch2Line />\n  </InputGroupAddon>",
      a.kbd === "on" &&
        '  <InputGroupAddon align="inline-end">\n    <Kbd>C</Kbd>\n  </InputGroupAddon>',
      "</InputGroup>",
    ]
      .filter(Boolean)
      .join("\n");
  },
  matrix: { rows: "state", cols: "icon" },
});
