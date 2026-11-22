import { initLogger } from "evlog";
import { identifyUser } from "evlog/better-auth";
import { createFsDrain } from "evlog/fs";
import { evlog } from "evlog/hono";
import { getConnInfo } from "@hono/node-server/conninfo";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { csrf } from "hono/csrf";

import { desktopOrigins, ENV } from "../config/env.server";
import { auth } from "./container";
import { createContext, type AppEnv } from "./context";
import { API_ROUTES, GOOGLE_NOTIFICATIONS_PATH } from "../constants/routes";
import { API_SPEC } from "../constants/server";
import { apiHandler, rpcHandler } from "./handlers";

initLogger({
  env: { service: "zaped-server" },
});

export const app = new Hono<AppEnv>();

app.use(evlog({ drain: ENV.NODE_ENV === "production" ? undefined : createFsDrain() }));

app.use(
  "/*",
  cors({
    origin: [ENV.CORS_ORIGIN, ...desktopOrigins],
    allowMethods: ["GET", "POST", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

// better-auth answers its own routes, so the session middleware below never runs for them.
// The server is exposed directly (no proxy), so rate limits key on the real socket address.
app.on(["POST", "GET"], "/api/auth/*", (c) => {
  const headers = new Headers(c.req.raw.headers);
  headers.set("x-forwarded-for", getConnInfo(c).remote.address ?? "");
  return auth.handler(new Request(c.req.raw, { headers }));
});

const csrfGuard = csrf({ origin: [ENV.CORS_ORIGIN, ...desktopOrigins] });

// API routes: reject cross-site form posts and oversized bodies before any work
for (const path of [`${API_ROUTES.RPC}/*`, `${API_ROUTES.OPENAPI}/*`]) {
  app.use(path, (c, next) =>
    c.req.path === GOOGLE_NOTIFICATIONS_PATH ? next() : csrfGuard(c, next),
  );
  app.use(path, bodyLimit({ maxSize: 100 * 1024 }));
}

app.use("*", async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  c.set("session", session);
  if (session) identifyUser(c.get("log"), session, { maskEmail: true });
  await next();
});

app.use("/*", async (c, next) => {
  const context = createContext({ context: c });

  const rpcResult = await rpcHandler.handle(c.req.raw, {
    prefix: API_ROUTES.RPC,
    context: context,
  });

  if (rpcResult.matched) {
    return c.newResponse(rpcResult.response.body, rpcResult.response);
  }

  const apiResult = await apiHandler.handle(c.req.raw, {
    prefix: API_ROUTES.OPENAPI,
    context: context,
  });

  if (apiResult.matched) {
    const response = c.newResponse(apiResult.response.body, apiResult.response);
    if (response.status === 401)
      response.headers.set("WWW-Authenticate", API_SPEC.BEARER_CHALLENGE);
    return response;
  }

  await next();
});

app.get("/", (c) => {
  return c.text("OK");
});
