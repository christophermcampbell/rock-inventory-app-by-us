# Pocket of Rocks

The App Store version. It started as a copy of the Passport trial version, and it is separate from the live app (`index.html` at the top of this repo).

- `www/` is the app itself. Rocks and photos stay on the phone, and it opens with no internet.
- The fonts are in `www/fonts/`, with their licenses.
- `server/` is the photo naming helper. It holds the Claude key, asks the question, and enforces the monthly limits set in `wrangler.toml`. Run its tests with `npm test`. They use a pretend Claude, so they're free.
- Cloudflare installs `server/` from this repo by itself, and also serves `www/` at the server's address as a test page. `NAMING_SERVER` in `www/index.html` picks the server.
- `www/toss.js` is Keep It or Toss It. Its question for Claude is in `server/worker.js`.
- `guides/` holds the ready-made care guides and fact cards. Put files in `guides/batches/`, then run `node guides/build.mjs`. It checks them and makes `www/guides.json`, which `www/ready.js` reads.
- Phones identify themselves with a random number, which can be faked, so the limit for everyone together is the one that protects the bill. Apple's App Attest would fix that in the iPhone project.
- `ios/App/App.xcodeproj` is the iPhone app. It shows `www/`, and every build copies the latest `www/` in, so there's nothing else to install. It uses [Capacitor](https://capacitorjs.com), pinned to one version.
- In the iPhone app, rocks and photos are kept as files (`ios/App/App/RockStore.swift`), because iPhones may clear a web page's own storage when space runs low. Phone backups include them.
- `.github/workflows/ios.yml` builds the app on a GitHub Mac when you start it by hand, and checks that a rock and its photo survive closing the app.
- The app's name is in `ios/App/App/Info.plist` (`CFBundleDisplayName`) and `www/`. Don't change the bundle ID, `com.christophermcampbell.rockapp`, once anyone has the app, because the phone would treat it as a different app with no rocks in it.
- Not done yet: selling photo check packs, a new icon, and a rock expert's check of the safety warnings.

## Put it on your own iPhone

You need a Mac with Xcode, the iPhone and its cable. A free Apple account works, but the app stops opening after 7 days until you press Play again. Your rocks stay as long as you don't delete the app.

1. Download the project from GitHub (Code, Download ZIP) and open the unzipped folder.
2. Open `appstore/ios/App/App.xcodeproj`. The first time, Xcode takes a few minutes to fetch Capacitor.
3. In Xcode, choose Xcode, Settings, Accounts, and add your Apple Account.
4. Click the blue App icon at the top left, then Signing & Capabilities. Tick Automatically manage signing, and pick your name under Team.
5. Plug in the iPhone and unlock it. Tap Trust if it asks.
6. At the top of Xcode, pick your iPhone from the device list, then press the Play button.
7. If the phone asks for Developer Mode, turn it on in Settings, Privacy & Security, Developer Mode, and restart.
8. If it says Untrusted Developer, go to Settings, General, VPN & Device Management on the phone, tap your account and tap Trust.
