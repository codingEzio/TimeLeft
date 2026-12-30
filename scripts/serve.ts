import { platform } from "./platform.ts";
const zp = platform();
const loopback = zp.verify || Deno.args.includes("--loopback");
const port = zp.port || Number(
  Deno.env.get(loopback ? "TIMELEFT_PORT" : "PROJECT_PORT") ??
    (loopback ? "0" : "NaN"),
);
if (!Number.isInteger(port) || port < (loopback ? 0 : 1) || port > 65535) {
  throw Error("A valid registered PROJECT_PORT is required");
}
const host = loopback ? "127.0.0.1" : "0.0.0.0";
const files: Record<string, [string, string]> = {
  "/": ["index.html", "text/html; charset=utf-8"],
  "/app.js": ["app.js", "text/javascript; charset=utf-8"],
  "/style.css": ["style.css", "text/css; charset=utf-8"],
  "/canvas.css": ["canvas.css", "text/css; charset=utf-8"],
  "/sw.js": ["sw.js", "text/javascript; charset=utf-8"],
  "/font-notices.txt": ["font-notices.txt", "text/plain; charset=utf-8"],
  "/LICENSE.txt": ["LICENSE.txt", "text/plain; charset=utf-8"],
  "/DeparturePixelZhCompact-d5eeaff4.woff2": [
    "DeparturePixelZhCompact-d5eeaff4.woff2",
    "font/woff2",
  ],
};
const server = Deno.serve(
  {
    hostname: host,
    port,
    onListen: ({ port }) =>
      console.log(`TimeLeft: http://${loopback ? host : "localhost"}:${port}/`),
  },
  zp.measure(async (request) => {
    const answer = zp.control(request);
    if (answer) return answer;
    const pathname = new URL(request.url).pathname;
    if (pathname === "/health") return new Response("ok");
    const file = files[pathname];
    if (!file) return new Response("Not found", { status: 404 });
    try {
      return new Response(
        await Deno.readFile(new URL(`../dist/${file[0]}`, import.meta.url)),
        {
          headers: {
            "content-type": file[1],
            "cache-control": "no-cache",
            "x-content-type-options": "nosniff",
          },
        },
      );
    } catch {
      return new Response("Build TimeLeft first", { status: 503 });
    }
  }),
);
zp.ready(() => server.shutdown());
