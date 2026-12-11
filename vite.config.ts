import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const API_ROUTE_MAP: Record<string, string> = {
  '/api/auth': 'api/auth.ts',
  '/api/portfolio': 'api/portfolio.ts',
  '/api/admin/projects': 'api/admin/projects.ts',
  '/api/admin/skills': 'api/admin/skills.ts',
  '/api/admin/certifications': 'api/admin/certifications.ts',
  '/api/admin/experiences': 'api/admin/experiences.ts',
  '/api/admin/media': 'api/admin/media.ts',
  '/api/admin/profile': 'api/admin/profile.ts',
  '/api/admin/upload': 'api/admin/upload.ts',
};

function readNodeRequestBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function localVercelApiPlugin(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      // Load .env and .env.local into process.env for local dev API handlers
      const env = loadEnv('development', process.cwd(), '');
      for (const [k, v] of Object.entries(env)) {
        if (process.env[k] === undefined) {
          process.env[k] = v;
        }
      }

      server.middlewares.use(async (req: IncomingMessage, res: ServerResponse, next) => {
        const rawUrl = req.url || '';
        if (!rawUrl.startsWith('/api/')) {
          return next();
        }

        const parsedUrl = new URL(rawUrl, `http://${req.headers.host || 'localhost:5173'}`);
        const relFile = API_ROUTE_MAP[parsedUrl.pathname];
        if (!relFile) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: `API route tidak ditemukan: ${parsedUrl.pathname}` }));
          return;
        }

        const absFile = path.resolve(process.cwd(), relFile);
        if (!fs.existsSync(absFile)) {
          return next();
        }

        try {
          const mod = await server.ssrLoadModule(absFile);
          const method = (req.method || 'GET').toUpperCase();
          const handler = mod[method];

          if (typeof handler !== 'function') {
            res.statusCode = 405;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ error: `Method ${method} tidak diizinkan.` }));
            return;
          }

          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (Array.isArray(value)) {
              for (const v of value) headers.append(key, v);
            } else if (typeof value === 'string') {
              headers.set(key, value);
            }
          }

          const hasBody = method !== 'GET' && method !== 'HEAD';
          const bodyBuf = hasBody ? await readNodeRequestBody(req) : undefined;

          const webReq = new Request(parsedUrl.toString(), {
            method,
            headers,
            body: hasBody && bodyBuf && bodyBuf.length > 0 ? new Uint8Array(bodyBuf) : undefined,
          });

          const webRes: Response = await handler(webReq);
          res.statusCode = webRes.status;

          const setCookies =
            typeof webRes.headers.getSetCookie === 'function'
              ? webRes.headers.getSetCookie()
              : [];
          webRes.headers.forEach((value, key) => {
            if (key.toLowerCase() === 'set-cookie') return;
            res.setHeader(key, value);
          });
          if (setCookies.length > 0) {
            res.setHeader('Set-Cookie', setCookies);
          }

          const outBuf = Buffer.from(await webRes.arrayBuffer());
          res.end(outBuf);
        } catch (err) {
          console.error('[local-vercel-api] Error:', err);
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ error: 'Terjadi kesalahan pada local API server.' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localVercelApiPlugin()],
  server: {
    host: true,
  },
});
