import { DurableObject } from "cloudflare:workers";
import { handleAsNodeRequest } from "cloudflare:node";
import mongoose from "mongoose";
import app from "./app";
import { dbConnectionInfo } from "../config";

export { Gallery } from "./portfolio/gallery";

const PORT = 50080;
app.listen(PORT);

let connectionOwner;

/**
 * Runs the Express app. A single instance handles every API request, so the
 * MongoDB connection stays open between requests.
 */
export class Api extends DurableObject {
  connect() {
    if (connectionOwner === this && mongoose.connection.readyState === 1) return;
    // Requests that arrive while it is connecting share the same attempt.
    this.connecting ??= this.openConnection().finally(() => {
      this.connecting = null;
    });
    return this.connecting;
  }

  async openConnection() {
    if (connectionOwner !== this) {
      // Cloudflare can restart this object without restarting the process. A
      // connection opened by the previous instance can't be used by this one.
      connectionOwner = this;
      await mongoose.disconnect().catch(() => {});
    }
    await mongoose.connect(dbConnectionInfo.dbUrl, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
  }

  async fetch(request) {
    try {
      await this.connect();
    } catch (error) {
      console.error("MongoDB connection error:", error.message);
      return Response.json(
        { error: "The database is not available" },
        { status: 503, headers: { "Access-Control-Allow-Origin": "*" } }
      );
    }
    return handleAsNodeRequest(PORT, request);
  }
}

const GALLERY_PATH = "/api/portfolio";

export default {
  // Only API requests get here. Cloudflare serves the React build by itself
  // (see "assets" in wrangler.jsonc).
  fetch(request, env) {
    const { pathname } = new URL(request.url);
    const isGallery =
      pathname === GALLERY_PATH || pathname.startsWith(`${GALLERY_PATH}/`);
    const namespace = isGallery ? env.GALLERY : env.API;

    return namespace
      .getByName("main", { locationHint: "enam" })
      .fetch(request);
  },
};
