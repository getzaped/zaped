import { z } from "zod";

export const HOME_PATH = "/";
export const SIGN_IN_PATH = "/sign-in";
export const SIGN_UP_PATH = "/sign-up";
export const FORGOT_PASSWORD_PATH = "/forgot-password";
export const RESET_PASSWORD_PATH = "/reset-password";

export const authSearchSchema = z.object({
  redirect: z
    .string()
    .refine((path) => path.startsWith("/") && !path.startsWith("//"))
    .optional()
    .catch(undefined),
});

export type AuthSearch = z.infer<typeof authSearchSchema>;

export const resetPasswordSearchSchema = z.object({
  token: z.string().min(1).optional().catch(undefined),
  error: z.string().optional().catch(undefined),
});

export const PASSWORD_MIN_LENGTH = 8;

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
  FORGOT_PASSWORD: "Forgot password?",
  FORGOT_TITLE: "Reset your password",
  FORGOT_DESCRIPTION:
    "Enter the email you signed up with and we'll send you a link to choose a new password.",
  SEND_LINK: "Send reset link",
  SENT_TITLE: "Check your inbox",
  SENT_DESCRIPTION: (email: string) =>
    `If an account exists for ${email}, we've sent a link to reset your password. It expires in an hour.`,
  BACK_TO_SIGN_IN: "Back to sign in",
  RESET_TITLE: "Choose a new password",
  RESET_DESCRIPTION: "You'll be signed out on your other devices once it's changed.",
  NEW_PASSWORD: "New password",
  CONFIRM_PASSWORD: "Confirm password",
  RESET_ACTION: "Reset password",
  RESET_DONE: "Password updated. Sign in with your new password.",
  INVALID_TITLE: "This link has expired",
  INVALID_DESCRIPTION:
    "Reset links work once and only for an hour. Request a new one to try again.",
  REQUEST_NEW_LINK: "Request a new link",
  EMAIL: "Email",
  INVALID_EMAIL: "Invalid email address",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters",
  PASSWORDS_DIFFER: "Passwords don't match",
} as const;
