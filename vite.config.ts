// Build setup for LIFE VI: Svelte, the app and 404 pages, the security policy, and the offline worker with the built file list.
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const OUT = 'dist';
const VERSION = process.env.VITE_APP_VERSION || 'dev';

// Everything comes from this site and nothing runs inline. GitHub Pages can't send headers, so this rides in a meta tag.
const POLICY = {
  app: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; manifest-src 'self'; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'",
  notFound: "default-src 'none'; style-src 'self'; img-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'",
};

// Build only: the dev server injects <style> tags for hot reload, which the policy would block
function securityPolicy(): Plugin {
  return {
    name: 'life-vi:csp',
    apply: 'build',
    transformIndexHtml(_html, ctx) {
      const content = ctx.filename.endsWith('404.html') ? POLICY.notFound : POLICY.app;
      return [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content }, injectTo: 'head-prepend' }];
    },
  };
}

// Fills the worker's file list from what the build wrote, so new or renamed files are cached offline without editing a list
function serviceWorker(): Plugin {
  // The page never loads these: link-preview and README images, and install icons the phone fetches by itself
  const skip = ['sw.js', '404.html', 'icons/og.jpg', 'icons/logo.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
  return {
    name: 'life-vi:service-worker',
    apply: 'build',
    closeBundle() {
      const files = (readdirSync(OUT, { recursive: true }) as string[])
        .map((f) => f.replaceAll('\\', '/')) // Windows lists paths with backslashes
        .filter((f) => statSync(join(OUT, f)).isFile() && !skip.includes(f))
        .sort();
      const template = readFileSync('src/service-worker.js', 'utf8');
      const hash = createHash('sha256').update(template);
      for (const f of files) hash.update(f).update(readFileSync(join(OUT, f)));
      const cache = `life-vi-${VERSION}-${hash.digest('hex').slice(0, 10)}`;
      const sw = template
        .replace("const CACHE = 'life-vi-dev';", `const CACHE = ${JSON.stringify(cache)};`)
        .replace('const FILES = [];', `const FILES = ${JSON.stringify(['./', ...files.map((f) => `./${f}`)])};`);
      if (sw.includes("'life-vi-dev'") || sw.includes('const FILES = [];')) throw new Error('src/service-worker.js: the CACHE or FILES placeholder is missing');
      writeFileSync(join(OUT, 'sw.js'), sw);
    },
  };
}

export default defineConfig({
  plugins: [svelte(), securityPolicy(), serviceWorker()],
  build: {
    outDir: OUT,
    assetsInlineLimit: 0, // inlined data: URLs would break the policy's img-src and font-src
    rollupOptions: { input: { main: 'index.html', notFound: '404.html' } },
  },
});
