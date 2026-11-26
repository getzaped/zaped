import { Link } from "@tanstack/react-router";
import { Button } from "@zaped/ui/components/button";
import { useState } from "react";

import { AuthHeading } from "../components/auth-shell";
import { ForgotPasswordForm } from "../components/forgot-password-form";
import { AUTH_COPY, SIGN_IN_PATH } from "../constants";

export function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return (
      <>
        <AuthHeading
          title={AUTH_COPY.SENT_TITLE}
          description={AUTH_COPY.SENT_DESCRIPTION(sentTo)}
        />
        <Button
          variant="outline"
          size="lg"
          className="h-11 w-full"
          nativeButton={false}
          render={<Link to={SIGN_IN_PATH} />}
        >
          {AUTH_COPY.BACK_TO_SIGN_IN}
        </Button>
      </>
    );
  }

  return (
    <>
      <AuthHeading title={AUTH_COPY.FORGOT_TITLE} description={AUTH_COPY.FORGOT_DESCRIPTION} />
      <ForgotPasswordForm onSent={setSentTo} />
    </>
  );
}
