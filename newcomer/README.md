# Newcomer versions

Four trial versions of the app for people who have never seen it. They are separate from the live app, whose code is `index.html` at the top of this repo.

- `passport/`: a rockhound passport with stamps, and sign previews for rock spots
- `pocket/`: three tabs and a big photo button
- `workbench/`: one safe next step for each rock
- `trail-guide/`: a gentle tour with a getting-started list
- `compare/`: screenshots and notes side by side

Each version starts empty and keeps rocks in the visitor's own browser (`store.js`). There is no shared database, and nothing goes to the live app's list or feedback. The sample rocks are made up.

A link ending in `#at-` and a place name, such as `#at-copper-creek`, greets people who scanned a sign there.

`detective.js` suggests names from simple questions. `hazards.js` holds the safety warnings, with sources. A rock expert has not checked either one, and none of this has been tried on a real phone yet.
