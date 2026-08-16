"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 8788);
const PUBLIC = path.join(__dirname, "public");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function send(res, file, status = 200) {
  const ext = path.extname(file).toLowerCase();
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(500);
      res.end("Server error");
      return;
    }
    res.writeHead(status, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=86400",
    });
    res.end(data);
  });
}

function safeJoin(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const file = path.normalize(path.join(PUBLIC, clean));
  if (!file.startsWith(PUBLIC)) return null;
  return file;
}

const server = http.createServer((req, res) => {
  let urlPath = req.url || "/";
  if (urlPath === "/") urlPath = "/index.html";

  let file = safeJoin(urlPath);
  if (!file) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(file, (err, st) => {
    if (!err && st.isFile()) {
      send(res, file);
      return;
    }
    if (!err && st.isDirectory()) {
      const indexFile = path.join(file, "index.html");
      if (fs.existsSync(indexFile)) {
        send(res, indexFile);
        return;
      }
    }
    if (!path.extname(file)) {
      const asDir = path.join(file, "index.html");
      if (fs.existsSync(asDir)) {
        send(res, asDir);
        return;
      }
    }
    send(res, path.join(PUBLIC, "404.html"), 404);
  });
});

server.listen(PORT, () => {
  console.log(`Profirina http://127.0.0.1:${PORT}`);
});
