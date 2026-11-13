import z from "zod";

export const enumValue = <T extends Record<string, string>>(values: {
  readonly [K in keyof T]: `${T[K]}`;
}) => z.enum(values);
