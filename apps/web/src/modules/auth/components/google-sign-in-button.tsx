import { Button } from "@zaped/ui/components/button";
import { toast } from "@zaped/ui/components/sonner";

import { AUTH_COPY, HOME_PATH, SIGN_IN_PATH } from "../constants";
import { authClient } from "../lib/auth-client";

export function GoogleSignInButton({ redirect }: { redirect?: string }) {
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
    <Button type="button" variant="outline" className="w-full" onClick={signIn}>
      {AUTH_COPY.CONTINUE_WITH_GOOGLE}
    </Button>
  );
}
