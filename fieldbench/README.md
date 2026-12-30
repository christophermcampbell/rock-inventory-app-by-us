# Field and Bench

Our own rock app, separate from the live one. Field: snap a rock, name it, keep it. Bench: pick a job, pick a rock, get the steps.

- `www` is the app. `worker.js` is the server. `wrangler.toml` holds the settings, including the spending limit for photo naming.
- Cloudflare builds it from this folder (root folder `fieldbench`) each time the chosen branch changes. The first build makes the empty database.
- Two secrets are added in Cloudflare and never written here: `PASSCODE` (6 characters or more) and `ANTHROPIC_API_KEY`. Without the key, everything works except naming from photos.
- An optional `PASSCODE_2` opens a second, separate collection.
- The web address is set in Cloudflare too.
- `npm install`, then `npm test`, checks it with pretend rocks and a pretend Claude. It costs nothing.
