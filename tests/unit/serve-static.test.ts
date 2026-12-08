import { spawn, type ChildProcess } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

const script = path.resolve(
  import.meta.dirname,
  "../../scripts/serve-static.mjs",
);

const FILES: Record<string, string> = {
  "index.html": "home",
  "404.html": "not found",
  "browse/index.html": "browse",
  "search-index.json": "{}",
};

function makeExport(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "serve-static-"));
  for (const [rel, content] of Object.entries(FILES)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), content);
  }
  return root;
}

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address ? address.port : 0;
      probe.close(() => {
        resolve(port);
      });
    });
  });
}

async function waitForServer(origin: string): Promise<void> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      await fetch(origin);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
  }
  throw new Error(`server at ${origin} never started`);
}

describe("serve-static", () => {
  const root = makeExport();
  let server: ChildProcess | undefined;
  let origin = "";

  beforeAll(async () => {
    const port = await freePort();
    origin = `http://127.0.0.1:${String(port)}`;
    server = spawn("node", [script, root, String(port), "/learn-anything"], {
      stdio: "ignore",
    });
    await waitForServer(origin);
  });

  afterAll(() => {
    server?.kill();
    fs.rmSync(root, { recursive: true, force: true });
  });

  const get = (urlPath: string) =>
    fetch(`${origin}${urlPath}`, { redirect: "manual" });

  it("serves index.html for a directory under the base path", async () => {
    const home = await get("/learn-anything/");
    expect(home.status).toBe(200);
    expect(home.headers.get("content-type")).toMatch(/text\/html/);
    expect(await home.text()).toBe("home");

    const browse = await get("/learn-anything/browse/");
    expect(await browse.text()).toBe("browse");
  });

  it("serves files with their content type", async () => {
    const response = await get("/learn-anything/search-index.json");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toMatch(/application\/json/);
  });

  it("redirects a directory without its trailing slash", async () => {
    const response = await get("/learn-anything/browse");
    expect(response.status).toBe(301);
    expect(response.headers.get("location")).toBe("/learn-anything/browse/");
  });

  it("answers unknown paths with 404.html", async () => {
    for (const urlPath of [
      "/learn-anything/missing/",
      "/browse/",
      "/learn-anything/../404.html",
    ]) {
      const response = await get(urlPath);
      expect(response.status).toBe(404);
      expect(await response.text()).toBe("not found");
    }
  });
});
