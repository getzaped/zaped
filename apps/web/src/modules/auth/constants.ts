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
  SIGN_IN_TITLE: "Sign in with email",
  SIGN_UP_TITLE: "Sign up",
  SIGN_IN: "Sign in",
  SIGN_UP: "Sign up",
  SUBMITTING: "Submitting...",
  NO_ACCOUNT: "Don’t have an account?",
  HAS_ACCOUNT: "Already have an account?",
  SIGN_UP_WITH_GOOGLE: "Sign up with Google",
  SIGN_IN_WITH_GOOGLE: "Sign in with Google",
  OR_SIGN_IN_WITH: "Or sign in with",
  EMAIL_PLACEHOLDER: "Enter your email",
  PASSWORD_PLACEHOLDER: "••••••••",
  PASSWORD: "Password",
  NAME: "Name",
  NAME_PLACEHOLDER: "Enter your name",
  NEW_PASSWORD_PLACEHOLDER: "Create a password",
  CONFIRM_PASSWORD_PLACEHOLDER: "Repeat the password",
  REMEMBERED_PASSWORD: "Remembered it?",
  NAME_TOO_SHORT: "Name must be at least 2 characters",
  FORGOT_PASSWORD: "Forgot password",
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
