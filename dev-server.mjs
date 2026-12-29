// Local stand-in for Vercel: serves static files and the Web-handler functions in /api.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { pathToFileURL } from "node:url";

if (existsSync(".env.development.local")) process.loadEnvFile(".env.development.local");

const root = process.cwd();
const port = Number(process.env.PORT) || 8080;
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".txt": "text/plain",
  ".xml": "application/xml",
};

async function handleApi(req, res, url) {
  const name = url.pathname.slice("/api/".length);
  if (!/^[a-z0-9-]+$/.test(name)) return send(res, 404, "Not found");
  const file = join(root, "api", `${name}.js`);
  if (!existsSync(file)) return send(res, 404, "Not found");

  const mod = await import(pathToFileURL(file).href);
  const handler = mod[req.method];
  if (!handler) return send(res, 405, "Method not allowed");

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const request = new Request(url, {
    method: req.method,
    headers: req.headers,
    body: ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks),
  });
  const response = await handler(request);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(Buffer.from(await response.arrayBuffer()));
}

async function handleStatic(res, pathname) {
  const clean = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, "");
  if (clean.split(/[/\\]/).some((part) => part.startsWith(".") || part === "node_modules" || part === "api")) {
    return send(res, 404, "Not found");
  }
  const candidates = [clean.endsWith("/") ? join(clean, "index.html") : clean, `${clean}.html`];
  for (const candidate of candidates) {
    const file = join(root, candidate);
    try {
      if ((await stat(file)).isFile()) {
        res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
        return res.end(await readFile(file));
      }
    } catch {}
  }
  res.writeHead(404, { "Content-Type": types[".html"] });
  res.end(await readFile(join(root, "404.html")));
}

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "text/plain" });
  res.end(body);
}

createServer(async (req, res) => {
  const proto = req.headers["x-forwarded-proto"]?.split(",")[0] ?? "http";
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  const url = new URL(req.url, `${proto}://${host}`);
  try {
    if (url.pathname.startsWith("/api/")) await handleApi(req, res, url);
    else await handleStatic(res, url.pathname);
  } catch (error) {
    console.error(error);
    send(res, 500, "Internal server error");
  }
}).listen(port, "0.0.0.0", () => console.log(`Iron Forge dev server on http://localhost:${port}`));
