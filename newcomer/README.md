# Newcomer versions

Four trial versions of the app for people who have never seen it. They are separate from the live app, whose code is `index.html` at the top of this repo.

- `../docs/passport/`: a rockhound passport with stamps, and sign previews for rock spots
- `../docs/pocket/`: three tabs and a big photo button
- `../docs/workbench/`: one safe next step for each rock
- `../docs/trail-guide/`: a gentle tour with a getting-started list
- `compare/` (here): screenshots and notes side by side

Each version starts empty and keeps rocks in the visitor's own browser (`store.js`). There is no shared database, and nothing goes to the live app's list or feedback. The sample rocks are made up.

A link ending in `#at-` and a place name, such as `#at-copper-creek`, greets people who scanned a sign there.

`detective.js` suggests names from simple questions. `hazards.js` holds the safety warnings, with sources. A rock expert has not checked either one, and none of this has been tried on a real phone yet.

## The websites

GitHub Pages serves the `docs/` folder of this branch, so each version has its own address ending in its folder name. Pushing a change there updates the site.

`app.js` offers to add the app to a phone's Home Screen, and `sw.js` lets it open with no signal. The rocks stay in the visitor's browser either way. On an iPhone, the Home Screen copy keeps a separate list from Safari.
