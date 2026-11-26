import { Link } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { useState } from "react";

import { AuthHeading } from "../components/auth-shell";
import { ResetPasswordForm } from "../components/reset-password-form";
import { AUTH_COPY, FORGOT_PASSWORD_PATH } from "../constants";

export function ResetPasswordPage({ token, error }: { token?: string; error?: string }) {
  const [invalid, setInvalid] = useState(Boolean(error) || !token);

  if (invalid || !token) {
    return (
      <>
        <AuthHeading title={AUTH_COPY.INVALID_TITLE} description={AUTH_COPY.INVALID_DESCRIPTION} />
        <Button
          size="lg"
          className="h-11 w-full"
          nativeButton={false}
          render={<Link to={FORGOT_PASSWORD_PATH} />}
        >
          {AUTH_COPY.REQUEST_NEW_LINK}
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading title={AUTH_COPY.RESET_TITLE} description={AUTH_COPY.RESET_DESCRIPTION} />
      <ResetPasswordForm token={token} onInvalid={() => setInvalid(true)} />
    </>
  );
}
