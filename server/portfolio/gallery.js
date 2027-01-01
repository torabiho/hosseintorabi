import { DurableObject } from "cloudflare:workers";
import urls from "./photoUrls";

const RESET_AFTER_MS = 60 * 60 * 1000;
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};
const json = (body, status = 200) =>
  Response.json(body, { status, headers: CORS });

/**
 * Mock server for the redux-photo-gallery demo. "Approves" a shared photo after
 * a few seconds and tells every connected page over a WebSocket. The photos go
 * back to their original state an hour after the last one was shared.
 */
export class Gallery extends DurableObject {
  async photos() {
    const shared = await this.ctx.storage.list({ prefix: "photo:" });
    return urls.map((url, index) => {
      const id = String(index + 1);
      return { id, website: shared.get(`photo:${id}`)?.website ?? null, url };
    });
  }

  async fetch(request) {
    const path = new URL(request.url).pathname
      .replace(/^\/api\/portfolio/, "")
      .replace(/\/$/, "");

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    if (path === "/ws") {
      if (request.headers.get("Upgrade") !== "websocket") {
        return json({ error: "Expected a WebSocket" }, 426);
      }
      const { 0: client, 1: server } = new WebSocketPair();
      this.ctx.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    if (path === "" && request.method === "GET") {
      return json({ photos: await this.photos() });
    }

    const [, id] = path.match(/^\/website\/photos\/([^/]+)$/) || [];
    if (id && request.method === "POST") return this.share(id);

    return json({ error: "not found" }, 404);
  }

  async share(id) {
    const photo = (await this.photos()).find((p) => p.id === id);
    if (!photo) return json({ error: "photo not found" }, 404);
    if (photo.website) {
      return json({ error: "photo already sent to website" }, 400);
    }

    photo.website = "PENDING_APPROVAL";
    // Send back an approval randomly between 3 and 6 seconds.
    const approveAt = Date.now() + (3 + Math.floor(Math.random() * 4)) * 1000;
    await this.ctx.storage.put({
      [`photo:${id}`]: { website: photo.website, approveAt },
      resetAt: Date.now() + RESET_AFTER_MS,
    });
    await this.scheduleNext();
    return json({ photo });
  }

  async scheduleNext() {
    const shared = await this.ctx.storage.list({ prefix: "photo:" });
    const due = [...shared.values()]
      .filter((p) => p.website === "PENDING_APPROVAL")
      .map((p) => p.approveAt);
    const next = due.length
      ? Math.min(...due)
      : await this.ctx.storage.get("resetAt");
    if (next) await this.ctx.storage.setAlarm(next);
  }

  async alarm() {
    const now = Date.now();
    for (const photo of await this.photos()) {
      const key = `photo:${photo.id}`;
      const saved = await this.ctx.storage.get(key);
      if (saved?.website !== "PENDING_APPROVAL" || saved.approveAt > now) {
        continue;
      }
      photo.website = "WEBSITE_APPROVED";
      await this.ctx.storage.put(key, { website: photo.website });
      const message = JSON.stringify({ event: "WEBSITE_APPROVED", photo });
      this.ctx.getWebSockets().forEach((ws) => ws.send(message));
    }

    if ((await this.ctx.storage.get("resetAt")) <= now) {
      await this.ctx.storage.deleteAll();
    } else {
      await this.scheduleNext();
    }
  }

  webSocketClose(ws, code) {
    // 1005 and 1006 only describe how a connection ended and can't be sent.
    ws.close(code === 1005 || code === 1006 ? 1000 : code);
  }
}
