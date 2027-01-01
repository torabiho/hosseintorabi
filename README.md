# [hosseintorabi.com](http://hosseintorabi.com)

This is my personal website that I have built using MongoDB, Express, React,
and Node. I have followed a modular paradigm by composing functions and
assembling components where each piece has its own responsibility. I have
also applied the separation of concerns principle by creating a 3-layer
architecture in the backend: Controller, Service and data access layers.

## Running on Cloudflare

The site is a Cloudflare Worker, configured in `wrangler.jsonc`. Cloudflare
serves the React build, and API requests go to the Express app in `server`.

- `npm install`, then copy `.dev.vars.example` to `.dev.vars` and fill it in
- `npm run build` builds the React app
- `npm run dev` runs everything at http://localhost:8787

The blog's API is at `/blog-api/api/posts` locally and at
`blog.api.hosseintorabi.com/api/posts` in production.
