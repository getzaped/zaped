import type { TemplateDefinition, TemplateRegistry, TemplateVariables } from "./types";

export const defineTemplate = <V extends TemplateVariables>(
  definition: TemplateDefinition<V>,
): TemplateDefinition<V> => definition;

export const defineTemplates = <R extends TemplateRegistry>(registry: R): R => registry;
