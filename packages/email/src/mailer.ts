import { TemplateFormat } from "./constants";
import { createRenderer, templateFile } from "./render";
import type {
  EmailSender,
  TemplateDefinition,
  TemplateRegistry,
  TemplateSource,
  TemplateVariables,
  VariablesOf,
} from "./types";

export type MailerOptions<R extends TemplateRegistry> = {
  sender: EmailSender;
  templates: R;
  source: TemplateSource;
  layout?: string;
};

export class Mailer<R extends TemplateRegistry> {
  private readonly renderer: ReturnType<typeof createRenderer>;

  constructor(private readonly options: MailerOptions<R>) {
    this.renderer = createRenderer({ source: options.source, layout: options.layout });
  }

  verify() {
    const { source, templates, layout } = this.options;
    if (layout) source.read(templateFile(layout, TemplateFormat.HTML));
    for (const name of Object.keys(templates)) {
      source.read(templateFile(name, TemplateFormat.HTML));
      source.read(templateFile(name, TemplateFormat.TEXT));
    }
  }

  async send<K extends keyof R & string>(name: K, to: string, variables: VariablesOf<R[K]>) {
    const definition = this.options.templates[
      name
    ] as unknown as TemplateDefinition<TemplateVariables>;
    const values = variables as TemplateVariables;
    const subject =
      typeof definition.subject === "function" ? definition.subject(values) : definition.subject;
    const { html, text } = this.renderer.render(name, subject, values);
    await this.options.sender.send({ to, subject, text, html });
  }
}

export function createMailer<R extends TemplateRegistry>(options: MailerOptions<R>) {
  const mailer = new Mailer(options);
  mailer.verify();
  return mailer;
}
