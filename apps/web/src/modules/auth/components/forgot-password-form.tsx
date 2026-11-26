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
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit();
        }}
        className="flex flex-col gap-6"
      >
        <form.Field name="email">
          {(field) => (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={field.name}>{AUTH_COPY.EMAIL}</Label>
              <Input
                id={field.name}
                name={field.name}
                type="email"
                autoComplete="email"
                autoFocus
                placeholder={AUTH_COPY.EMAIL_PLACEHOLDER}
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
              {isSubmitting ? AUTH_COPY.SUBMITTING : AUTH_COPY.SEND_LINK}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <p className="flex justify-center gap-1 text-sm text-muted-foreground">
        {AUTH_COPY.REMEMBERED_PASSWORD}
        <Button
          variant="link"
          color="brand"
          className="font-semibold"
          nativeButton={false}
          render={<Link to={SIGN_IN_PATH} />}
        >
          {AUTH_COPY.SIGN_IN}
        </Button>
      </p>
    </>
  );
}
