import { ToggleGroup, ToggleGroupItem } from "@zaped/ui/components/toggle-group";
import type { ComponentType } from "react";

export type ChoiceOption<T> = { value: T; label: string; icon?: ComponentType };

export function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: ChoiceOption<T>[];
  onChange: (value: T) => void;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[String(value)]}
      onValueChange={(values: string[]) => {
        const next = options.find((option) => String(option.value) === values[0]);
        if (next) onChange(next.value);
      }}
    >
      {options.map(({ value: optionValue, label: optionLabel, icon: Icon }) => (
        <ToggleGroupItem key={String(optionValue)} value={String(optionValue)}>
          {Icon && <Icon data-icon="inline-start" />}
          {optionLabel}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
