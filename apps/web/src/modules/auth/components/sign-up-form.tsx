import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { Input } from "@zaped/ui/components/input";
import { Label, LabelAsterisk } from "@zaped/ui/components/label";
import { toast } from "@zaped/ui/components/sonner";
import z from "zod";

import { GoogleSignInButton } from "./google-sign-in-button";
import { AUTH_COPY, HOME_PATH, PASSWORD_MIN_LENGTH, SIGN_IN_PATH } from "../constants";
import { authClient } from "../lib/auth-client";

const FIELDS = [
  {
    name: "name",
    label: AUTH_COPY.NAME,
    type: "text",
    autoComplete: "name",
    placeholder: AUTH_COPY.NAME_PLACEHOLDER,
  },
  {
    name: "email",
    label: AUTH_COPY.EMAIL,
    type: "email",
    autoComplete: "email",
    placeholder: AUTH_COPY.EMAIL_PLACEHOLDER,
  },
  {
    name: "password",
    label: AUTH_COPY.PASSWORD,
    type: "password",
    autoComplete: "new-password",
    placeholder: AUTH_COPY.NEW_PASSWORD_PLACEHOLDER,
  },
] as const;

export function SignUpForm({ redirect }: { redirect?: string }) {
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      await authClient.signUp.email(
        {
          email: value.email,
          password: value.password,
          name: value.name,
        },
        {
          onSuccess: () => {
            void navigate({ href: redirect ?? HOME_PATH });
          },
          onError: (error) => {
            toast.error(error.error.message || error.error.statusText);
          },
        },
      );
    },
    validators: {
      onSubmit: z.object({
        name: z.string().min(2, AUTH_COPY.NAME_TOO_SHORT),
        email: z.email(AUTH_COPY.INVALID_EMAIL),
        password: z.string().min(PASSWORD_MIN_LENGTH, AUTH_COPY.PASSWORD_TOO_SHORT),
      }),
    },
  });

  return (
    <>
      <div className="flex flex-col gap-6">
        <form
          id="sign-up"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="flex flex-col gap-4"
        >
          {FIELDS.map(({ name, label, type, autoComplete, placeholder }) => (
            <form.Field key={name} name={name}>
              {(field) => (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={field.name}>
                    {label}
                    <LabelAsterisk className="text-current" />
                  </Label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type={type}
                    autoComplete={autoComplete}
                    placeholder={placeholder}
                    aria-required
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
        </form>

        <div className="flex flex-col gap-4">
          <form.Subscribe
            selector={(state) => ({ canSubmit: state.canSubmit, isSubmitting: state.isSubmitting })}
          >
            {({ canSubmit, isSubmitting }) => (
              <Button
                type="submit"
                form="sign-up"
                size="lg"
                className="h-11 w-full"
                disabled={!canSubmit || isSubmitting}
              >
                {isSubmitting ? AUTH_COPY.SUBMITTING : AUTH_COPY.SIGN_UP}
              </Button>
            )}
          </form.Subscribe>
          <GoogleSignInButton redirect={redirect} label={AUTH_COPY.SIGN_UP_WITH_GOOGLE} />
        </div>
      </div>

      <p className="flex justify-center gap-1 text-sm text-muted-foreground">
        {AUTH_COPY.HAS_ACCOUNT}
        <Button
          variant="link"
          color="brand"
          className="font-semibold"
          nativeButton={false}
          render={<Link to={SIGN_IN_PATH} search={{ redirect }} />}
        >
          {AUTH_COPY.SIGN_IN}
        </Button>
      </p>
    </>
  );
}
