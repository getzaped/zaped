import z from "zod";

const idTokenPayload = z.object({ email: z.email() });

function payloadOf(idToken: string | null | undefined): unknown {
  const [, payload] = (idToken ?? "").split(".");
  if (!payload) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

export function emailFromIdToken(idToken: string | null | undefined): string | null {
  const result = idTokenPayload.safeParse(payloadOf(idToken));
  if (!result.success) return null;
  return result.data.email;
}
