export interface EmailMessage {
  readonly to: readonly string[];
  readonly subject: string;
  readonly text: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<void>;
}

export class ResendEmailSender implements EmailSender {
  constructor(private readonly apiKey: string, private readonly from: string) {}

  async send(message: EmailMessage): Promise<void> {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: this.from, to: message.to, subject: message.subject, text: message.text }),
    });
    if (!response.ok) throw new Error(`Resend failed: ${response.status} ${await response.text()}`);
  }
}

/** Used until the club has a verified domain for Resend. */
export class LogEmailSender implements EmailSender {
  async send(message: EmailMessage): Promise<void> {
    console.log(`[email disabled] to=${message.to.join(',')} subject=${message.subject}`);
  }
}

export function emailSenderFor(env: Cloudflare.Env): EmailSender {
  return env.RESEND_API_KEY && env.EMAIL_FROM
    ? new ResendEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM)
    : new LogEmailSender();
}
