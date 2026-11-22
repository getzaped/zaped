import z from "zod";

export const enumValue = <T extends Record<string, string>>(values: {
  readonly [K in keyof T]: `${T[K]}`;
}) => z.enum(values);

export const storedEnum = <T extends Record<string, string>>(values: {
  readonly [K in keyof T]: `${T[K]}`;
}) => z.string().pipe(z.enum(values));
