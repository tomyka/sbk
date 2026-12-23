import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  output: 'server',
  // Images are resized in the browser before upload; no Cloudflare Images or KV sessions needed.
  adapter: cloudflare({ imageService: 'passthrough' }),
  session: false,
  site: 'https://svetaine.sbk-kaunas.workers.dev',
  trailingSlash: 'never',
});
