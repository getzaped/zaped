import { useForm } from "@tanstack/react-form";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { Input } from "@zaped/ui/components/input";
import { Label } from "@zaped/ui/components/label";
import { toast } from "@zaped/ui/components/sonner";
import z from "zod";

import { AUTH_COPY, PASSWORD_MIN_LENGTH, SIGN_IN_PATH } from "../constants";
import { authClient } from "../lib/auth-client";

const schema = z
  .object({
    password: z.string().min(PASSWORD_MIN_LENGTH, AUTH_COPY.PASSWORD_TOO_SHORT),
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, {
    message: AUTH_COPY.PASSWORDS_DIFFER,
    path: ["confirm"],
  });

const FIELDS = [
  {
    name: "password",
    label: AUTH_COPY.NEW_PASSWORD,
    placeholder: AUTH_COPY.NEW_PASSWORD_PLACEHOLDER,
  },
  {
    name: "confirm",
    label: AUTH_COPY.CONFIRM_PASSWORD,
    placeholder: AUTH_COPY.CONFIRM_PASSWORD_PLACEHOLDER,
  },
] as const;

export function ResetPasswordForm({ token, onInvalid }: { token: string; onInvalid: () => void }) {
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: { password: "", confirm: "" },
    onSubmit: async ({ value }) => {
      const { error } = await authClient.resetPassword({ newPassword: value.password, token });
      if (error) {
        if (error.code === "INVALID_TOKEN") {
          onInvalid();
          return;
        }
        toast.error(error.message || error.statusText);
        return;
      }
      toast.success(AUTH_COPY.RESET_DONE);
      void navigate({ to: SIGN_IN_PATH });
    },
    validators: { onSubmit: schema },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-4">
        {FIELDS.map(({ name, label, placeholder }, index) => (
          <form.Field key={name} name={name}>
            {(field) => (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={field.name}>{label}</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  autoComplete="new-password"
                  autoFocus={index === 0}
                  placeholder={placeholder}
                  className="h-11 px-3.5 text-base"
                  aria-invalid={field.state.meta.errors.length > 0 || undefined}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {field.state.meta.errors.map((error) => (
                  <p key={error?.message} className="text-sm text-destructive">
                    {error?.message}
                  </p>
                ))}
              </div>
            )}
          </form.Field>
        ))}
      </div>

      <form.Subscribe
        selector={(state) => ({ canSubmit: state.canSubmit, isSubmitting: state.isSubmitting })}
      >
        {({ canSubmit, isSubmitting }) => (
          <Button
            type="submit"
            size="lg"
            className="h-11 w-full"
            disabled={!canSubmit || isSubmitting}
          >
            {isSubmitting ? AUTH_COPY.SUBMITTING : AUTH_COPY.RESET_ACTION}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
