import { protectedProcedure, publicProcedure } from "../app/procedures";

export function healthRoutes() {
  return {
    healthCheck: publicProcedure.handler(() => "OK"),
    privateData: protectedProcedure.handler(({ context }) => {
      const { id, name, email } = context.session.user;
      return { message: "This is private", user: { id, name, email } };
    }),
  };
}
