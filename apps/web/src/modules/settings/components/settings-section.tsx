import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldTitle,
} from "@zaped/ui/components/field";
import { SectionHeader, SectionHeaderTitle } from "@zaped/ui/components/section-header";
import type { ReactNode } from "react";

export function SettingsRow({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <Field
      orientation="horizontal"
      className="items-center border-b border-border py-4 last:border-b-0"
    >
      <FieldContent>
        <FieldTitle>{title}</FieldTitle>
        <FieldDescription>{hint}</FieldDescription>
      </FieldContent>
      {children}
    </Field>
  );
}

export function SettingsSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-1">
      <SectionHeader>
        <SectionHeaderTitle>{title}</SectionHeaderTitle>
      </SectionHeader>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <FieldGroup className="gap-0">{children}</FieldGroup>
    </section>
  );
}
