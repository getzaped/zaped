import { Button } from "@zaped/ui/components/button";
import { toast } from "@zaped/ui/components/sonner";

import googleSrc from "../assets/google.svg";
import { HOME_PATH, SIGN_IN_PATH } from "../constants";
import { authClient } from "../lib/auth-client";

export function GoogleSignInButton({ redirect, label }: { redirect?: string; label: string }) {
  const signIn = async () => {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}${redirect ?? HOME_PATH}`,
      errorCallbackURL: `${window.location.origin}${SIGN_IN_PATH}`,
    });
    if (error) {
      toast.error(error.message || error.statusText);
    }
  };

  return (
    <Button type="button" variant="outline" size="lg" className="h-11 w-full" onClick={signIn}>
      <img src={googleSrc} alt="" width={20} height={20} data-icon="inline-start" />
      {label}
    </Button>
  );
}
