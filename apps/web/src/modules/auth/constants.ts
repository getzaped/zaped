import { z } from "zod";

export const HOME_PATH = "/";
export const SIGN_IN_PATH = "/sign-in";
export const SIGN_UP_PATH = "/sign-up";

export const authSearchSchema = z.object({
  redirect: z
    .string()
    .refine((path) => path.startsWith("/") && !path.startsWith("//"))
    .optional()
    .catch(undefined),
});

export type AuthSearch = z.infer<typeof authSearchSchema>;

export const AUTH_COPY = {
  BRAND: "zaped",
  SIGN_IN_TITLE: "Welcome back",
  SIGN_IN_DESCRIPTION: "Sign in to pick up where you left off.",
  SIGN_UP_TITLE: "Create your account",
  SIGN_UP_DESCRIPTION: "Plan your days, tasks and calendar in one place.",
  SIGN_IN: "Sign in",
  SIGN_UP: "Sign up",
  SUBMITTING: "Submitting...",
  NO_ACCOUNT: "Need an account?",
  HAS_ACCOUNT: "Already have an account?",
  CONTINUE_WITH_GOOGLE: "Continue with Google",
} as const;
