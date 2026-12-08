#!/usr/bin/env node
/*
  Serves a static export the way GitHub Pages does, so e2e tests exercise the
  same URLs the deployed site answers:

    - files live under an optional base path (e.g. /learn-anything)
    - `dir/` serves `dir/index.html`; `dir` without a slash redirects to `dir/`
    - anything else answers 404 with the export's `404.html`

  Usage:
    node scripts/serve-static.mjs [rootDir] [port] [basePath]
*/
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const [rootArg = "out", portArg = "3000", basePath = ""] =
  process.argv.slice(2);
const root = path.resolve(rootArg);

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
};

function isFile(file) {
  return fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?? false;
}

function isDirectory(file) {
  return fs.statSync(file, { throwIfNoEntry: false })?.isDirectory() ?? false;
}

/** The response for a request path: a file to send, a redirect, or a 404. */
function resolve(urlPath) {
  if (!urlPath.startsWith(`${basePath}/`)) return { status: 404 };
  const relative = decodeURIComponent(urlPath.slice(basePath.length));
  const file = path.join(root, relative);
  if (file !== root && !file.startsWith(`${root}${path.sep}`)) {
    return { status: 404 };
  }
  if (isDirectory(file)) {
    if (!urlPath.endsWith("/")) return { status: 301, location: `${urlPath}/` };
    const index = path.join(file, "index.html");
    return isFile(index) ? { status: 200, file: index } : { status: 404 };
  }
  return isFile(file) ? { status: 200, file } : { status: 404 };
}

function send(response, status, file) {
  const type = CONTENT_TYPES[path.extname(file)] ?? "application/octet-stream";
  response.writeHead(status, { "content-type": type });
  fs.createReadStream(file).pipe(response);
}

const server = http.createServer((request, response) => {
  const urlPath = new URL(request.url ?? "/", "http://localhost").pathname;
  const result = resolve(urlPath);
  if (result.status === 301) {
    response.writeHead(301, { location: result.location }).end();
  } else if (result.status === 200) {
    send(response, 200, result.file);
  } else {
    send(response, 404, path.join(root, "404.html"));
  }
});

server.listen(Number(portArg), "127.0.0.1");
