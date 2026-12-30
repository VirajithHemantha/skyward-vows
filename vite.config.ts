import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {dateFull, names, wedding} from './src/wedding.config';

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Writes the couple's details into the page itself, for link previews and guests without JavaScript. */
function weddingHead(siteUrl: string): Plugin {
  const title = escape(`${names} · Wedding Invitation`);
  const description = escape(`Join us on ${dateFull} at ${wedding.venue.name}. Our journey to forever begins.`);
  const events = wedding.timeline.map((e) => `<li>${escape(`${e.time}: ${e.title}`)}</li>`).join('');
  return {
    name: 'wedding-head',
    transformIndexHtml: (html) => html
      .replace('</head>', `  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${siteUrl}/journey/share.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
</head>`)
      .replace('<div id="root"></div>', `<div id="root"></div>
  <noscript><h1>${escape(names)}</h1><p>${description}</p><ul>${events}</ul><p><a href="${escape(wedding.venue.mapsUrl)}">Get Directions</a></p></noscript>`),
  };
}

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  // Link previews need an absolute address: set SITE_URL, or let Vercel provide it.
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const siteUrl = env.SITE_URL || (host ? `https://${host}` : '');
  return {
    plugins: [react(), tailwindcss(), weddingHead(siteUrl)],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
