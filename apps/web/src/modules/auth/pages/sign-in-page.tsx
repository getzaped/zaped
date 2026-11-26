import { AuthHeading } from "../components/auth-shell";
import { SignInForm } from "../components/sign-in-form";
import { AUTH_COPY } from "../constants";

export function SignInPage({ redirect }: { redirect?: string }) {
  return (
    <>
      <AuthHeading title={AUTH_COPY.SIGN_IN_TITLE} />
      <SignInForm redirect={redirect} />
    </>
  );
}
