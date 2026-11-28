// @ts-check
import { defineConfig } from 'astro/config';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: 'https://www.magicalstrings.com',
  // Committed to git: the InMotion server has no Node, it pulls and copies build/.
  outDir: './build',
  // /events/ → events/index.html, which Apache serves with no rewrite rules.
  build: { format: 'directory' },
  // Old URLs keep working.
  redirects: {
    '/events': '/concerts/',
    '/events/past': '/concerts/past/',
    '/classes': '/teaching/',
  },
  trailingSlash: 'ignore',
  // Content Security Policy, emitted as a <meta> tag on every page with
  // hashes for Astro's own scripts/styles. Header-only rules (frame-ancestors)
  // live in public/.htaccess.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        // Bandcamp album players
        'frame-src https://bandcamp.com',
        // PayPal donate button
        'form-action https://www.paypal.com',
        "base-uri 'self'",
        "object-src 'none'",
      ],
    },
  },
  // No Markdown code blocks on this site; Shiki's inline styles conflict with CSP.
  markdown: { syntaxHighlight: false },
  image: {
    // Responsive images by default: srcset + sizes generated for every <Picture>.
    layout: 'constrained',
  },
});
