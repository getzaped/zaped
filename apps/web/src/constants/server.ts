import { ENV } from "@/config/env";

/**
 * Strips the trailing slash. Outside the browser, `SERVER_URL` from the
 * process env takes precedence over the configured URL.
 */
function resolveServerUrl(url: string) {
  const processEnv = typeof process === "undefined" ? undefined : process.env;
  const resolved =
    typeof window === "undefined" && processEnv?.SERVER_URL ? processEnv.SERVER_URL : url;

  return resolved.endsWith("/") ? resolved.slice(0, -1) : resolved;
}

/** API server base URL, without trailing slash. */
export const SERVER_URL = resolveServerUrl(ENV.VITE_SERVER_URL);

/** oRPC endpoint. */
export const RPC_URL = `${SERVER_URL}/rpc`;

/** Better-Auth endpoint. */
export const AUTH_URL = `${SERVER_URL}/api/auth`;
