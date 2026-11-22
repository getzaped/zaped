import { protectedProcedure, publicProcedure } from "../app/procedures";
import { healthOutput, privateDataOutput } from "../dto/health.dto";

export function healthRoutes() {
  return {
    healthCheck: publicProcedure
      .route({ method: "GET", path: "/health" })
      .output(healthOutput)
      .handler(() => "OK"),
    privateData: protectedProcedure
      .route({ method: "GET", path: "/private" })
      .output(privateDataOutput)
      .handler(({ context }) => {
        const { id, name, email } = context.session.user;
        return { message: "This is private", user: { id, name, email } };
      }),
  };
}
