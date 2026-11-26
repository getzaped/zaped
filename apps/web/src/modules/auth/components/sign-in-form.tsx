import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { Input } from "@zaped/ui/components/input";
import { Label } from "@zaped/ui/components/label";
import { toast } from "@zaped/ui/components/sonner";
import z from "zod";

import { GoogleSignInButton } from "./google-sign-in-button";
import dividerSrc from "../assets/divider.svg";
import {
  AUTH_COPY,
  FORGOT_PASSWORD_PATH,
  HOME_PATH,
  PASSWORD_MIN_LENGTH,
  SIGN_UP_PATH,
} from "../constants";
import { authClient } from "../lib/auth-client";

const FIELDS = [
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
    autoComplete: "current-password",
    placeholder: AUTH_COPY.PASSWORD_PLACEHOLDER,
  },
] as const;

function Divider() {
  return (
    <div className="flex items-center gap-1">
      <img src={dividerSrc} alt="" className="block h-px min-w-0 flex-1" />
      <span className="text-xs font-medium text-subtle-foreground">
        {AUTH_COPY.OR_SIGN_IN_WITH}
      </span>
      <img src={dividerSrc} alt="" className="block h-px min-w-0 flex-1" />
    </div>
  );
}

export function SignInForm({ redirect }: { redirect?: string }) {
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      await authClient.signIn.email(
        {
          email: value.email,
          password: value.password,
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
        email: z.email(AUTH_COPY.INVALID_EMAIL),
        password: z.string().min(PASSWORD_MIN_LENGTH, AUTH_COPY.PASSWORD_TOO_SHORT),
      }),
    },
  });

  return (
    <>
      <div className="flex flex-col gap-4">
        <GoogleSignInButton redirect={redirect} label={AUTH_COPY.SIGN_IN_WITH_GOOGLE} />
        <Divider />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-2">
            <div className="flex flex-col gap-4">
              {FIELDS.map(({ name, label, type, autoComplete, placeholder }) => (
                <form.Field key={name} name={name}>
                  {(field) => (
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor={field.name}>{label}</Label>
                      <Input
                        id={field.name}
                        name={field.name}
                        type={type}
                        autoComplete={autoComplete}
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
            <div className="flex justify-end">
              <Button
                variant="link"
                color="brand"
                className="font-semibold"
                nativeButton={false}
                render={<Link to={FORGOT_PASSWORD_PATH} />}
              >
                {AUTH_COPY.FORGOT_PASSWORD}
              </Button>
            </div>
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
                {isSubmitting ? AUTH_COPY.SUBMITTING : AUTH_COPY.SIGN_IN}
              </Button>
            )}
          </form.Subscribe>
        </form>
      </div>

      <p className="flex justify-center gap-1 text-sm text-muted-foreground">
        {AUTH_COPY.NO_ACCOUNT}
        <Button
          variant="link"
          color="brand"
          className="font-semibold"
          nativeButton={false}
          render={<Link to={SIGN_UP_PATH} search={{ redirect }} />}
        >
          {AUTH_COPY.SIGN_UP}
        </Button>
      </p>
    </>
  );
}
