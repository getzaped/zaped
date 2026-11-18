import { Button } from "@zaped/ui/components/button";
import { toast } from "sonner";

import { authClient } from "../lib/auth-client";

export function GoogleSignInButton() {
  const signIn = async () => {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/dashboard`,
      errorCallbackURL: `${window.location.origin}/login`,
    });
    if (error) {
      toast.error(error.message || error.statusText);
    }
  };

  return (
    <Button type="button" variant="outline" className="w-full" onClick={signIn}>
      Continue with Google
    </Button>
  );
}
