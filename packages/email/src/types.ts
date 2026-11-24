export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

export type TemplateVariables = Record<string, string>;

export type TemplateDefinition<V extends TemplateVariables> = {
  subject: string | ((variables: V) => string);
  readonly accepts?: (variables: V) => void;
};

export type TemplateRegistry = Record<string, TemplateDefinition<never>>;

export type VariablesOf<D> = D extends TemplateDefinition<infer V> ? V : never;

export interface TemplateSource {
  read(file: string): string;
}
