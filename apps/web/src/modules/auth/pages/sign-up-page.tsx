import { AuthHeading } from "../components/auth-shell";
import { SignUpForm } from "../components/sign-up-form";
import { AUTH_COPY } from "../constants";

export function SignUpPage({ redirect }: { redirect?: string }) {
  return (
    <>
      <AuthHeading title={AUTH_COPY.SIGN_UP_TITLE} description={AUTH_COPY.SIGN_UP_DESCRIPTION} />
      <SignUpForm redirect={redirect} />
    </>
  );
}
