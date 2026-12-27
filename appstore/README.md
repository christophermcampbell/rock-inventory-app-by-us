# Pocket of Rocks

The App Store version. It started as a copy of the Passport trial version, and it is separate from the live app (`index.html` at the top of this repo).

- `www/` is the app itself. Rocks and photos stay on the phone, and it opens with no internet.
- The fonts are in `www/fonts/`, with their licenses.
- `server/` is the photo naming helper. It holds the Claude key, asks the question, and enforces the monthly limits set in `wrangler.toml`. Run its tests with `npm test`. They use a pretend Claude, so they're free.
- Cloudflare installs `server/` from this repo by itself, and also serves `www/` at the server's address as a test page. `NAMING_SERVER` in `www/index.html` picks the server.
- `www/toss.js` is Keep It or Toss It. Its question for Claude is in `server/worker.js`.
- `guides/` holds the ready-made care guides and fact cards. Put files in `guides/batches/`, then run `node guides/build.mjs`. It checks them and makes `www/guides.json`, which `www/ready.js` reads.
- Phones identify themselves with a random number, which can be faked, so the limit for everyone together is the one that protects the bill. Apple's App Attest would fix that in the iPhone project.
- Not done yet: the iPhone project that wraps `www/`, a new icon, and a rock expert's check of the safety warnings.
