import { createAuthClient } from "better-auth/react";

import { AUTH_URL } from "@/constants/server";

export const authClient = createAuthClient({
  baseURL: AUTH_URL,
});
