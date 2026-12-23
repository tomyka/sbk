/// <reference types="astro/client" />

declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    SITE_URL: string;
    /** Secret, not a var: the repository is public. Comma separated. */
    ADMIN_EMAILS?: string;
    EMAIL_FROM: string;
    TURNSTILE_SITE_KEY: string;
    TURNSTILE_SECRET_KEY: string;
    RESEND_API_KEY?: string;
    /** Local development only: bypasses the login with this identity. */
    DEV_ADMIN_EMAIL?: string;
  }
}

declare namespace App {
  interface Locals {
    adminEmail?: string;
    cfContext: ExecutionContext;
  }
}
