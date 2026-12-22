import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { MediaStore } from '../../services/media';

export const GET: APIRoute = async ({ params }) => {
  const image = params.key ? await new MediaStore(env.DB).get(params.key) : null;
  if (!image) return new Response('Nerasta', { status: 404 });
  return new Response(image.bytes, {
    headers: {
      'Content-Type': image.contentType,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
};
