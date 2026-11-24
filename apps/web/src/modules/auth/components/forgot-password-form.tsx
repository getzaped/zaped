import { useForm } from "@tanstack/react-form";
import { Link } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { Input } from "@zaped/ui/components/input";
import { Label } from "@zaped/ui/components/label";
import { toast } from "@zaped/ui/components/sonner";
import z from "zod";

import { AUTH_COPY, RESET_PASSWORD_PATH, SIGN_IN_PATH } from "../constants";
import { authClient } from "../lib/auth-client";

export function ForgotPasswordForm({ onSent }: { onSent: (email: string) => void }) {
  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      const { error } = await authClient.requestPasswordReset({
        email: value.email,
        redirectTo: `${window.location.origin}${RESET_PASSWORD_PATH}`,
      });
      if (error) {
        toast.error(error.message || error.statusText);
        return;
      }
      onSent(value.email);
    },
    validators: {
      onSubmit: z.object({ email: z.email(AUTH_COPY.INVALID_EMAIL) }),
    },
  });

  return (
    <div className="flex flex-col gap-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="space-y-4"
      >
        <form.Field name="email">
          {(field) => (
            <div className="space-y-2">
              <Label htmlFor={field.name}>{AUTH_COPY.EMAIL}</Label>
              <Input
                id={field.name}
                name={field.name}
                type="email"
                autoComplete="email"
                autoFocus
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

        <form.Subscribe
          selector={(state) => ({ canSubmit: state.canSubmit, isSubmitting: state.isSubmitting })}
        >
          {({ canSubmit, isSubmitting }) => (
            <Button type="submit" className="w-full" disabled={!canSubmit || isSubmitting}>
              {isSubmitting ? AUTH_COPY.SUBMITTING : AUTH_COPY.SEND_LINK}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <p className="text-center text-sm">
        <Link
          to={SIGN_IN_PATH}
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          {AUTH_COPY.BACK_TO_SIGN_IN}
        </Link>
      </p>
    </div>
  );
}
