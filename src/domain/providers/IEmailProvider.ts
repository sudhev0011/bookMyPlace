export interface IEmailOptions {
  to: string;
  subject: string;
  html: string;
}

export interface IEmailProvider {
  sendEmail(options: IEmailOptions): Promise<void>;
}