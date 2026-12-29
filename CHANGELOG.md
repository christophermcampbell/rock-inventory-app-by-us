# What changed and when

Newest first. Times are Eastern. Each line matches a commit, so open the commit to see the exact code that changed.

## December 29, 2026

- **12:51 AM: Pocket of Rocks has all 193 ready-made care guides.**
  - Micas, metal ores, soft minerals, common rocks, fossils, arrowheads and more. They work offline and use no photo checks.
  - The app now gives its own red warning for monazite, manganese ores, and rocks that may hold asbestos, such as hornblende and vermiculite. Stone tools and flakes get the same warning as arrowheads. The live app didn't change.

## December 28, 2026

- **11:31 PM: Pocket of Rocks has 30 more ready-made care guides, for 40 in all.**
  - Agates, jaspers and chert, then gems like emerald, tourmaline and moonstone, then ruby, garnet, kyanite and others. They work offline and use no photo checks. The live app didn't change.

## December 27, 2026

- **4:28 PM: In Pocket of Rocks, the Kit page lets you pick which rock.**
  - Care guides, fact cards and home tests always opened one rock, usually the newest. Now each shows a list of your rocks to search. Name that rock lists the ones with no name, and Snap one rock opens the camera or photo choices right away. The live app didn't change.

- **3:43 PM: Pocket of Rocks deletes rocks that have a photo, and shows when a rock was added.**
  - Delete in a rock's menu did nothing if the rock had a photo. Now it works, and tapping minus on the last piece asks if you want to delete the rock.
  - Adding to a rock you already had raised the count but left you where you were, so it looked like nothing happened. Now the app takes you to the rock and outlines it, and the same photo can't be added twice. The live app didn't change.

- **1:27 PM: Pocket of Rocks keeps page titles and messages out from under the iPhone's clock.**
  - Found on the first run in a pretend iPhone, where a saved rock and its photo were still there after the app was closed and opened again. The live app didn't change.

- **12:49 PM: Pocket of Rocks has an iPhone project.**
  - Rocks and photos are kept as files on the phone, and a backup opens the iPhone's Share menu. The steps for trying it on your own iPhone are in `appstore/README.md`. It hasn't been tried on a real iPhone yet. The live app didn't change.

- **12:25 PM: Keep It or Toss It says plainly that it uses the free photo checks.**
  - It shows how many are left, and reminds you to add a rock right away if you're keeping it, so you don't spend a second check on it. The live app didn't change.

- **12:15 PM: Pocket of Rocks has Keep It or Toss It.**
  - One photo out in the field gets a likely name, a verdict and any warnings. It only says toss when it's confident, and never when the rock could be a fossil. Each photo uses one photo check, and where you're digging is never sent. If there's no signal, you can save the photo for later or answer questions instead. The live app didn't change.

- **11:48 AM: Pocket of Rocks has its first 10 ready-made care guides, all kinds of quartz.**
  - They come with the app, so they work offline and use no photo checks. A “quartz point” gets no guide, because it could be an arrowhead. Any “quartz cluster” is told never to tumble. The live app didn't change.

- **11:32 AM: Pocket of Rocks will give 5 free photo checks a month instead of 10.**
  - The test page keeps 30. The live app didn't change.

- **11:27 AM: Pocket of Rocks now names rocks with Claude Sonnet 5.6 instead of Opus 5.6.**
  - In a test on 18 real specimens it was about as accurate and cost a little over half as much, 2.3 cents a check instead of 4.2. The live app didn't change.

- **11:06 AM: The Pocket of Rocks test page can compare Claude models.**
  - Only the test page can choose. The app always uses the one the server is set to. The live app didn't change.

- **10:28 AM: Pocket of Rocks will give 10 free photo checks a month.**
  - The test page keeps 30 while we try things out. The live app didn't change.

- **10:26 AM: Pocket of Rocks shows how many photo checks are left this month.**
  - A check that fails isn't counted against you. This is the groundwork for a free monthly amount plus paid packs. The live app didn't change.

- **9:14 AM: Pocket of Rocks can show ready-made care guides and fact cards.**
  - They come with the app, so they need no internet and no Claude call. The guides themselves are still being written. The live app didn't change.

- **9:06 AM: Pocket of Rocks has a test page with photo naming switched on.**
  - It's served by the photo server itself. While testing, everyone together gets 100 photo checks a month. The live app didn't change.

- **8:54 AM: The Pocket of Rocks photo server installs itself on Cloudflare.**
  - Changes to `appstore/server` go live from GitHub on their own. The live app didn't change.

- **8:34 AM: Pocket of Rocks can name a rock from its photo.**
  - It asks before the first photo is sent, and saying no still leaves the question helper. The answer can be changed in Kit. Where a rock was found and your notes are never sent.
  - Photos go through a small server, in `appstore/server`, that limits checks per phone and for everyone together each month.
  - It's switched off until that server is set up. Tested with a pretend Claude, not the real one.
  - Care guides and fact cards written online are left out of this version. The live app didn't change.

- **8:31 AM: Pocket of Rocks, the App Store version, is started.**
  - It's a copy of the Passport trial version with the new name, in the new `appstore` folder. The live app didn't change.
  - It opens with no internet, because the fonts are now built in. The sign previews for rock spot owners are left out.

## December 26, 2026

- **8:25 PM: Michael reads the facts and care.**
  - The speakers on the fact card and the care and shaping guide now play recordings of Michael, made with the smoother version of his voice. Rock names keep the Michael they had.
  - New rocks, looked-up-again text, notes, guesses and Keep It or Toss It answers still use your device's own voice. If a recording won't load or play, that voice takes over.
  - A few tumbling sections no longer read out a stray "zero".
  - The recordings are of our own collection's text, so those files (`voice-*.js`) stay in the app and out of GitHub.
- **7:53 PM: Cheat cards.**
  - Every rock's page has a Cheat card button. It makes a two-sided 3 by 5 index card: how to spot it on the front, how to look after it on the back.
  - The card uses the facts and care guide already saved for that rock, plus built-in spotting tips for about 60 common rocks and fossils. Hazards like asbestos or silica dust come first on the back.
  - Save as a picture puts both sides in one image. Print it 6 inches wide and fold it on the dashed line.
  - Where you found it, your notes and where you keep it are left off, so a card is safe to share. The code is in the new file `cheatcard.js`.
- **12:27 PM: Speakers on each rock's page.**
  - The basics, your notes, the top guesses, the tests, every fact and every care and shaping part each have their own speaker. Each one reads only its own part, even when that part is closed. Tap it again to stop.
  - Lists of links, videos and photos don't have one. It uses your device's own voice.
  - Long labels, like a tumbling tip, now wrap instead of running off the edge.
- **12:26 PM: Emerald Hollow Mine is first in the list of places.**
  - It was already there, but tucked inside a group named for Boone and Banner Elk. It now has its own Hiddenite group, right after the places you've used.
- **12:22 PM: Keep It or Toss It reads each section out loud.**
  - A speaker sits next to the instructions, the verdict, the warning, the likely names and the quick check. Each one reads only its own part. Tap it again to stop.
  - It uses your device's own voice, because Claude writes these answers on the spot and the Michael recordings only cover rock names.
- **11:11 AM: Keep It or Toss It.**
  - On the Identify page: snap one rock while you're digging and Claude says what it probably is, and whether to keep it, toss it or hang on to it until you can check. It also warns you if the rock is easy to damage.
  - It only says toss when Claude is fairly sure and nothing good is a real possibility. A blurry or muddy photo should come back as hang on to it.
  - Pick where you're digging once and it remembers on that device. If the signal drops, the photo stays while the app is open so you can try again.
  - Nothing is saved unless you tap Add it to my collection, then Save. You can also put it in your quick buttons in Settings.
- **1:18 AM: The speaker icon has a better voice.**
  - Tapping the speaker now plays recorded names in a natural-sounding voice called Michael, instead of the phone's robotic one. All 193 built-in words are recorded, in the new file `sayvoice.js`.
  - A name that isn't recorded yet still uses your device's own voice.
- **12:14 AM: See and hear how to say each rock's name.**
  - A line under the name spells it out, like "BRAY-kee-uh-pod", with the loud part in capitals. It shows in My Collection, on each rock's page, in the slideshow, on photo guesses and on the wishlist.
  - Tap the small speaker next to it and your device's own voice says the name. Tap again to stop.
  - About 190 words are built in. For other names, Claude adds it with the fact card. Settings can hide the line in the My Collection list.

## December 25, 2026

- **10:12 PM: Checkboxes to merge rocks and fossils.**
  - Every entry in My Collection has a checkbox on its photo. Check two or more, tap Merge, and pick which one to keep.
  - Counts are added together and every photo and note moves over. Anything different about the others, like where they were found, is written in the notes. Undo puts it all back.
  - It warns before mixing rocks with fossils, and won't merge two entries that are both in the tumbler.
  - The Duplicates tool now saves those differences in the notes too.
- **12:04 PM: Bug or idea? link on every page.**
  - A small link at the bottom right of every page opens a quick form: pick broken, new idea or change, type a sentence, and hit Send. You never leave the app.
  - On the Home page it sits to the right of the big-screen showcase link.
  - A scheduled Claude task turns the notes into GitHub issues four times a day. GitHub is public, and the form says so.
- **11:32 AM: My tools: took off the pieces that aren't for stone.**
  - The 14 bits and wheels marked "Not for stone" came out of the racks, so they no longer show in My tools. "Put back" at the top of the page brings them back.
  - The rack spots for everything else were checked against the labels on the 3D printed racks, and they all match.
  - The Bit guide still shows those pieces with their "Not for stone" warning.
- **10:08 AM: My tools: where each tool goes.**
  - 25 tools now show their spot on the racks, using the names on the 3D printed rack strips, like "Small rack: DIAMOND".
  - "My tools" can be picked as a quick button for the Home page.
  - Added in another chat, and copied here afterward.

## December 24, 2026

- **9:16 PM: Bit guide: corrected pink stones and buffs.**
  - The guide said pink stones are too soft for quartz. That was wrong. The grit is hard enough, but the stone wears down and glazes over instead of cutting.
  - The scrubby buffs page now explains why they leave polished stone dull, and when they are fine to use.
- **9:15 PM: Wishlist: tools and supplies to buy.**
  - The Wishlist has a new section at the bottom for tools and supplies, each with a note, a link to the shop, and a Got it button.
  - Claude does not go looking for tools in the wild. Lookups are only for rocks, gems and fossils.
- **8:16 PM: Workshop and the Bit guide.**
  - Utilities is now called Workshop. The tools and tumbler are at the top, and everything else is under Collection upkeep.
  - New Bit guide: tap a picture of a bit to see what it is, what it is good for, how to use it, speed, wet or dry, what to keep it away from, and when it is worn out. The pictures are of the real bits.
  - "What are you trying to do?" picks the bits for a job, in order, and says what is missing from the drawer.
  - A color guide explains what pink, orange, green and sparkly mean, and a shape guide covers the diamond bits.
  - My tools and the Bit guide link to each other and share the same safe on stone labels.
- **8:01 PM: My tools: what you have and what is safe on stone.**
  - A new My tools page lists the bits, wheels and Dremels, with a picture, how many there are, and whether each one is safe on stone. It opens from Utilities, or from the Home page if you turn it on in Settings.
  - You can change counts, edit or remove a tool, and add your own.
  - Care guides now know which tools you own, and say when you already have one.
  - Added in another chat. Its picture file, toolbox.jpg, stays in the app because photos are not stored here.
- **4:51 PM: Keep the phone menu on screen.**
  - Fixes the bottom menu dropping out of sight on a phone, so it only showed after scrolling all the way down.
  - The likely cause is an iPhone bug: after typing, like in the title box in Home settings, the phone can leave the bottom menu in the wrong place when the keyboard closes.
  - The app now checks how much of the screen can really be seen and lifts the menu and the Undo message back into view.

## December 23, 2026

- **6:09 PM: Read the size from calipers in the photo.**
  - Measure a rock with digital calipers, lay them beside it with the number still showing, and take the photo. Claude reads the number when it names the rock and fills in the size.
  - It shows the number it read, so a wrong one is easy to spot. If the screen is blurry, the unit is unclear, or the number does not fit how big the rock looks, it leaves the size alone and says so.
  - A size you picked by hand for that rock always wins. The size set for a whole batch gets replaced by the calipers.
  - Works for one rock per photo, in quick adds and in the longer ways to add. Photos cut out of a picture of many rocks are skipped.
  - Size menus can now show an exact size, like 1.24 in.
- **6:00 PM: Size and weight while you quick add.**
  - A batch of rocks asks "How big are most of these?" once, then lets you change the odd ones under their photo and add a weight if you have a scale. This works for many rocks in one photo too.
  - Quick adding just one rock asks for its size right after it saves.
  - Size and weight are also in My details, on each rock's page, in Finish later and in the spreadsheet. Missing info now asks for the size of rocks that could be tumbled.
  - A real weight beats the guess from size when the app works out how full a barrel is.
- **5:54 PM: Tumbler: suggest a load for the barrel.**
  - New "Suggest a load" button when adding rocks to the tumbler. It picks rocks that can tumble together, and how many pieces of each. Tap it again for a different load.
  - It aims for about 2 pounds of rock in a 3 lb barrel, or 4 in the Raytech vibe, and skips anything with a warning or too big for the barrel.
  - You can set how big a usual piece is for each rock. The app works out the weight from that, and shows how full the barrel would be.
  - The Harbor Freight barrels are now listed as 3 lb each.
- **5:53 PM: "Not recommended" now counts as a no for tumbling.**
  - Care guides that said "Not recommended" or "Not a good tumbler", like the garnet in schist, chrysocolla and crinoid, showed a green label and got no red flag. Now they show red, and the tumbler flags them.
- **5:17 PM: Reworded one code comment.**
  - Nothing changed on screen. The live app and this copy match again.
- **4:50 PM: Tumbler: add several rocks at once and check that they match.**
  - Pick as many rocks as you want for one load. Each gets a line that says good match, close match, or red flag against the others.
  - A bad mix is split into loads that work, with a button to keep just one of them.
  - Red flags: hardness more than 1 apart, arrowheads, most fossils, metal ores, or a care guide that says no. It asks you to tap twice before going ahead anyway.
  - Each rock keeps its own piece count and before photo. The whole load is one undo.
- **4:21 PM: Real photos of similar rocks in the care guide.**
  - Photos of others like yours now shows three real photos on the page instead of only links. It covers 56 kinds.
  - Each photo has a credit, and tapping it shows where it came from. Kinds without photos still get links.
- **2:55 PM: Turn off Read it to me for now.**
  - Read it to me is gone from every page. The code is still there but switched off, ready to come back later as one button per section.
  - The Settings page's address changed so its link opens properly.
- **2:54 PM: Gallery and slideshow: sort, group or arrange by hand.**
  - Order the show-off gallery by most photos, name, newest, oldest, type, category, place or color, mix it up, or use your own order. The slideshow follows the same order.
  - To arrange by hand, tap rocks or pick a whole group, then move them to the front, before another rock, or to the end.
- **2:53 PM: Category filter.**
  - Filter My Collection by family, like all the quartz types together. There are 14 categories, worked out from the name.
  - If the app sorts one wrong, pick its category yourself in My details.
- **2:51 PM: Tumbler: pick a barrel, and check dates that fit the rock.**
  - Barrels 1 to 4 are the two Harbor Freight tumblers. The fifth choice is the Raytech vibe.
  - The check date is filled in from the rock, the step and the kind of tumbler. You can still change it, or set one number for everything in Settings.
  - The tracker is grouped by barrel and can move a whole barrel on together. It warns about mixed grits, mismatched hardness, soft stones, and coarse grit in the vibe.
- **2:49 PM: Gem mine dropdown for where a rock was found.**
  - Everywhere the app asks where a rock was found, you can pick from 42 gem mines and bucket spots, or places you have used before. "Other" lets you type your own.
- **2:39 PM: Settings page and a home page you can rearrange.**
  - Settings, from the round button on Home or from Utilities: light or dark, colors, text size, font, sort order, photo size, what new rocks start with, tumbler and backup reminders.
  - Home page pieces can be turned on or off, moved, and set to half or full width. New ones: quick buttons, Rock of the day, and sections for rocks, gems, fossils, Finish later, the tumbler and the wishlist.
  - Settings stay on each device. You can save yours as the shared setup, and resetting never touches your rocks.
- **2:28 PM: Most accurate ID: pick the stronger or quicker model.**
  - A dropdown at Step 3. Stronger is the default. The choice also covers "Update the guess" after the home tests.
- **12:06 PM: Most accurate ID, a third way to add.**
  - New option on the Add page for the rocks that stump you. It has a labeled spot for each photo: dry, wet, close-up and next to a coin, plus an optional backlit one.
  - Asks where it was found and what you noticed, tells you once if a photo is missing, then sends you on to the home tests.
  - Uses Claude's strongest model. The place starts blank here, so Claude isn't told "salted mine" about a creek rock.
- **1:54 AM: Menu button on each rock, Utilities tab and tumbler tracker.**
  - The big Edit and Delete buttons in My Collection are now one "..." menu with Edit, Add to tumbler and Delete.
  - "Tidy Up" is now the Utilities tab. Tumbler tracker, Finish later, Backup, Undo, Duplicates and Missing info each fold up, with a line showing how they stand.
  - Tumbler tracker: asks for a before photo, tracks coarse, medium, pre-polish and polish with a date to check, and asks for an after photo at the end. Rocks on the same step can move on together.
  - It warns when a care guide says not to tumble, or when hardness doesn't match what is already in the barrel.
  - Before and after pictures show in the tracker and on each rock's page.
- **1:34 AM: Quick add: many rocks in one photo.**
  - Lay 6 to 8 rocks on white paper and take one picture. The app finds each rock, numbers it with a box, and cuts the picture into one photo per rock.
  - Boxes can be moved, resized, removed or added before cutting. "Have Claude find them" is there if the app gets it wrong.
  - The cut photos go into the batch, so you check them and the place before anything is saved. One undo takes back the whole batch.
- **1:07 AM:** A batch of rocks now asks "Where did you find these?" and starts with the gem mine filled in, instead of leaving the place blank.
- **1:06 AM:** Read aloud can use any English voice on the device. The Voice menu lists them with the best one first and plays a sample when you pick one.
- **12:27 AM: Re-organized add specimen page and made it more detailed so it's clear.**
  - The page now has two parts, "Quick add" and "Take your time", each explaining when to use it.
  - Quick add has two buttons: "Just one rock" and "A batch of rocks". The batch button replaces "Add many at once". You collect photos first, remove any you don't want, then save them all.
  - Each batch rock shows its photo while it saves. If one fails, its photo goes back in the batch to try again. The whole batch is one undo.
  - When you already have a rock like it, every way of adding now asks the same question, then asks for anything that entry is missing (where, when, color, where you keep it).
  - The "already have this" question now also shows up right after Claude identifies a photo.

## December 22, 2026

- **6:17 PM (several upgrades in one commit):** collapsible sections, Quick Add with a Finish later list, adding to an entry you already have, tools and techniques with links to buy, read out loud, search and filters, big-photo detail page, show-off slideshow, and backup and restore. These were made one at a time between 3:45 and 6:17 PM, but only the final version was available to save here.
- **3:45 PM:** Edit and Delete buttons on every entry, with "are you sure?"
- **2:48 PM:** Undo (last 4 changes), Tidy Up page with missing info, and wishlist places to look
- **2:28 PM:** Menu, Identify page and Wishlist
- **2:06 PM:** Fact cards
- **1:52 PM:** Home tests walkthrough (hardness, streak, luster, magnet)
- **1:50 PM:** Several photos per find
- **1:22 PM:** Top 3 guesses, how sure, and a test to tell them apart

## December 21, 2026

- **10:58 PM:** Starting point for this history
