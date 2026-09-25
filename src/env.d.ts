/// <reference types="astro/client" />

declare namespace Cloudflare {
  interface Env {
    DB: D1Database;
    MEDIA: R2Bucket;
    SITE_URL: string;
    ADMIN_EMAILS: string;
    EMAIL_FROM: string;
    ACCESS_TEAM_DOMAIN: string;
    ACCESS_AUD: string;
    TURNSTILE_SITE_KEY: string;
    TURNSTILE_SECRET_KEY: string;
    RESEND_API_KEY?: string;
    /** Local development only: bypasses Cloudflare Access with this identity. */
    DEV_ADMIN_EMAIL?: string;
  }
}

declare namespace App {
  interface Locals {
    adminEmail?: string;
  }
}
