# K-pop fan pages

An unofficial fan site. Stray Kids is the first group on it. Every group is one folder of words, dates, colours and photos, and the site is built from those folders.

## Run it

You need Node 22 or newer. There is nothing to install.

```
npm run dev      # http://127.0.0.1:4321, builds again and reloads when you save a file
npm run build    # writes the finished site to dist/
npm test         # checks the data and the built pages
```

`dist/index.html` also works when you open it with a double-click.

## The ten interactions

| Interaction | Where it is on the page | Code |
| --- | --- | --- |
| Toggle squash: the knob stretches as it slides and lands round | Show Japanese releases, Show dates already played | `src/kit/01-toggle.js` |
| Hold to confirm: let go early and it drains back | Hold to make a member your bias, Hold to clear them all (in the heart menu) | `src/kit/02-hold.js` |
| Magnetic buttons: the button leans to the cursor, its label leans further | Pick your bias, Pull three cards, Back to the top | `src/kit/03-magnet.js` |
| Tab pill glide: the front edge leaves first, the back catches up | Teams, tour regions | `src/kit/04-pill.js` |
| Velocity tilt: it swings with how fast you drag it | The R in the headline, the photocards | `src/kit/05-tilt.js` |
| Liquid heart: it pours, sloshes and settles | Every record, the big heart, the heart in the top bar | `src/kit/06-heart.js` |
| Origin-aware menu: it grows out of the button you pressed | Listen, the group name, the heart in the top bar, Menu on a phone | `src/kit/07-menu.js` |
| Search expand: the icon rolls aside as the field unrolls | Top bar, or press `/` | `src/kit/08-search.js` |
| Skeleton handoff: the shimmer itself uncovers the photo | The photocards, each time you pull | `src/kit/09-skeleton.js` |
| Button to progress: the button becomes the bar and turns back | Save my card | `src/kit/10-progress.js` |

They share one clock and one kind of spring (`src/kit/00-core.js`). Everything works with a mouse, a finger or the keyboard. Visitors whose device asks for less motion get the same results without the movement.

## Add a group

1. Copy `groups/stray-kids` to `groups/your-group` and change `slug` in its `group.mjs` to the folder's name.
2. Change the words, dates and colours in `group.mjs`. The comments in it say what each part is for.
3. Put its photos in `photos/` and its credits in `credits.json`.
4. Add it to `groups/index.mjs`. The first group in that list is the front page; the others are built at `/their-slug/`. The menu under the group's name lists them all.
5. Run `npm test`. It finds impossible dates, missing photos, missing credits and text that is hard to read on its background.

Not every group has everything, so these can be left out:

- `music`, `cards` or `tour`: the section and its link disappear.
- `hero.pull`: the letter that can be taken out of the name.
- `hero.em` and `hero.emStacked`: the width of the headline. The page measures it and prints the right numbers in the browser's console, so you can add them afterwards.
- `members.photo`: without a group photo, "Pick your bias" shows the members' portraits in a row.
- `members.units` and `tour.regions`: use an empty list, `[]`, and the tabs disappear.
- `music.next`, `tour.photo`, `words.photo`, a member's `extra` line, and `hints` for the search.

### Photos

All of them are `.webp`.

| Name | Size | Used for |
| --- | --- | --- |
| `group-left`, `group-right` | 1600 wide, plus `-s` at 900 | The headline. One photo is fine too. If there is a lot of sky above the heads, `y` in `group.mjs` trims some of it on short phones. |
| `crew` | As wide as the photo it comes from, see-through, plus `-s` at 2560 if that is wider than 2560 | "Pick your bias": the whole group, cut out. See below. |
| `line-<member>` | 960 x 1200 | The fan card, and the row of members when there is no group photo. `focus` in the data says where the face is, from 0 (left) to 1 (right). |
| `card-<member>-<year>-<month>` | 704 x 1088, plus `-s` at 132 x 204 | The photocards. |
| The tour photo | 2000 wide, plus `-s` at 1000 | The tour section. |
| The photo under "New here?" | 1600 wide, plus `-s` at 900 | The questions. |

Only use photos you are allowed to use: CC BY, CC BY-SA, CC0 or public domain. The build stops when a photo has no entry in `credits.json`, and the page lists every credit at the bottom. The photos here are cropped and resized and otherwise exactly as they were published, except the one in "Pick your bias", which is also cut out from the wall behind the group. When you change a photo more than cropping and resizing it, say how under `changes` in `credits.json`, and the page will say so too.

### The group photo

In "Pick your bias" everyone is cut out of one photo, so a team can keep its colours while the others turn dark and grey. `tools/cut-out.swift` makes that from an ordinary photo, on a Mac:

```
swiftc -O tools/cut-out.swift -o /tmp/cut-out
/tmp/cut-out photo.png groups/your-group lee-know han i-n felix bang-chan hyunjin seungmin changbin
```

The names are the members' ids, from left to right. It works best when people stand side by side and every face can be seen. **Take the largest photo you can find.** On a sharp laptop screen the group is about 2750 pixels wide, so a photo under 2500 looks soft there.

You get two files in your group's folder: `crew.json`, which stays there, and `crew.png`. Save that one as `photos/crew.webp`, and once more 2560 pixels wide as `photos/crew-s.webp`, with any converter that keeps it see-through, such as squoosh.app. (Not with the Mac's own `sips`: it turns dark clothes almost black.) Then delete the PNG.

Look at the edges before you publish. Where macOS took a piece of the background for hair, or gave somebody's sleeve to a neighbour, you can put that right by listing the corners of the piece. `groups/stray-kids/crew.txt` has the names and all corrections for the photo on this page, and the top of the tool explains how they are written:

```
/tmp/cut-out photo.png groups/stray-kids @groups/stray-kids/crew.txt
```

## Keep it current

The page works out the next show from today's date, and it changes the line about Lee Know's album by itself on 19 January 2027. These need a person:

- new records, and the heading "Nine No. 1s in a row"
- tour dates that are added or moved
- Han's song count, which is from August 2026
- `checked`, the date shown next to the sources

## Put it online

Upload `dist/` to any host for static sites. On Vercel, import the repository: `vercel.json` already says how to build it.

## Credits

The photos come from Wikimedia Commons and are credited one by one at the bottom of the page and in `groups/stray-kids/credits.json`. The typefaces are Gasoek One and Epilogue, both under the SIL Open Font License. The file for Gasoek One and its licence are in `src/fonts/`.

Made by a fan. Not connected to Stray Kids or JYP Entertainment.
