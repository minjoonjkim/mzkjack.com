# mzkjack.com

Personal website of Minjoon Jack Kim. Static HTML, no build step, hosted on GitHub Pages.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The site. Renders everything from `content.js`. |
| `content.js` | All English text on the site: profile, tabs, sections. Edit this to change content. |
| `content.ko.js` | The Korean site, same shape as `content.js`. Managed separately; the ENG / 한국어 switch in the header picks one. |
| `admin.html` | Password-protected editor with live preview. Publishes straight to GitHub. |
| `admin.js`, `admin-core.js`, `admin-i18n.js` | Editor: the page, the logic that needs no page, and every word it shows in English and Korean. |
| `site-core.js` | Shared by the site and the editor: icons, content migrations, race arithmetic. |
| `tests/` | `node --test "tests/*.test.js"` checks migrations, language syncing, change lists and race arithmetic. |
| `admin-config.js` | Repo name plus your encrypted GitHub token (written by the editor on first setup). |
| `images/` | Portrait, banner and logos. The editor saves new ones under a fresh name; `profile.photo` says which portrait is in use. |
| `fonts/` | Metropolis (public domain), the site typeface: the free face closest to Proxima Nova. Latin only; Hangul uses the system font. |
| `media/YYYY-MM/…` | Photos, videos and route maps attached to posts and races. Created by the editor when you publish. |
| `CNAME` | Custom domain for GitHub Pages. |

## Languages

The site is available in English and Korean. Visitors switch with the **ENG / 한국어** control in the header; the choice is remembered in the browser, and a first visit from a Korean-language browser starts in Korean. `?lang=ko` or `?lang=en` in the URL forces one. Everything the page says on its own (dates, race tallies, empty states, buttons) follows the chosen language; everything else comes from the matching content file.

`content.js` is English and `content.ko.js` is Korean. The words in each are written separately and never copied between them. In the editor, the **ENG / 한국어** switch above the page chooses which language you are looking at and editing.

The page layout is shared. When you move, add or remove a tab or a section in either language, the editor makes the same change in the other one and publishes both files together. A section that is new to the other language shows up with its text blank, ready to translate. Photos, dates, links and other data that has no language are mirrored the same way. Tabs are matched by their id (`about`, `blogs`, `hobbies`) and sections by a shared `_id`, so keep those the same in both files if you edit them by hand.

## Editing content

**Option A: the editor.** Click **Edit** in the site footer (or open `https://mzkjack.com/admin.html`) and enter your password. You see the site itself, with an **Edit** button on every section. The editing panel opens on the right only while you edit, and **Done** closes it.

- **Edit** a section with its button, or an item by pointing at it: Edit and Delete appear in its corner. Clicking the item works too. The path at the top of the panel (Profile > Experience) leads back up. **Edit tabs** holds the tabs, the basic info (photo, name, contact) and the site title.
- **Add** with the button under each section, or with **New** in the top bar: blog post, race result, short update, section.
- **Reorder** in the section's panel by dragging the handle, or with Alt and the up or down arrow. **Delete** with the bin; the message that appears can undo it.
- **Undo / redo** with Ctrl+Z and Ctrl+Shift+Z, up to 100 steps, across both languages.
- **Races:** choosing a distance fills in the kilometres, and the pace follows from the finish time until you type your own.
- **On a phone** the editor opens on a short menu: race result, photos, short update.

Every change is saved on the device straight away, photos included, and survives closing the tab. Nothing reaches the site until **Publish**, which lists what was added, edited and deleted in either language, then uploads the files and writes both content files as needed. If something else was published since the editor loaded, it says so and asks before replacing it. The site updates within about a minute.

**Settings** holds the colour theme, publish history (the last 10 versions; restoring one loads it as a draft), refresh, download, editor language, password and lock.

**Option B: by hand.** Edit `content.js` (or `content.ko.js` for Korean) in any text editor and push. Text fields accept `**bold**` and line breaks.

Section types available in `content.js` (and under **Add section** in the editor):

- `text` — a title and paragraphs
- `entries` — jobs, degrees, activities (heading, org, location, dates, bullets)
- `table` — name / description / tags / link rows. `layout: "cards"` draws them as a two-column grid (projects), `"table"` as a table (certifications)
- `courses` — coursework: department, course code, course name and a description per course. The site folds the rows into one group per department, in the order departments first appear. It closes the Profile tab; the old `#study` and `#academics` addresses lead to it.
- `skills` — label / chips rows
- `stats` — three big numbers with labels
- `cards` — a two-column grid of small cards with facts
- `blog` — a writing tab: an index of posts, and a full-width reading view for each one. Post bodies are Markdown (headings, lists, quotes, code fences, images, links, bold/italic). The index shows date, reading time, tags and an auto-excerpt; each post lives at `#<tab>/<slug>`.
- `posts` — a feed of dated posts with a title, body and any number of photos or videos. **New > Short update** writes into the first one and makes it if there is none.
- `races` — a race log. Shows total distance, best full and best half marathon, filters by distance, and a timeline by year. A race with notes, a map or photos can be unfolded; the rest stay on one line.

Dates are accepted as `2026-10-25`, `2026.10.25` or `2026/10/25` and normalised. A race with a finish time counts as run whatever its date says, so a typo in the year cannot push a finished race into the future. Average pace is derived from finish time and distance when you leave it blank.

Race counts come from the entries themselves — a race dated in the future is listed as *Upcoming* and left out of the totals until the day passes. Races are ordered by date, newest first, so there is nothing to reorder by hand. Distances: `full`, `half`, `10k`, `5k`, `ultra`, `trail`, `tri`, `hyrox`, `other`; set `km` for anything without a fixed distance.

A tab with three or more sections shows them behind a row of buttons made from the section titles. A section with `under` set to another section's `_id` shares that section's button, so Profile has four buttons for its eight sections: About, Experience (with Extracurricular), Projects (with Skills) and Education (with Certifications and Coursework). **Button** in a section's panel sets it.

## Profile and migrations

`profile.headline` is the sentence under your name; blank shows the first role. `profile.quote` follows it in a quote typeface, without quotation marks of its own. `profile.resumeUrl` adds a Resume button; blank uses the other language's file, and with neither there is no button.

Content files written before the redesign still work: `site-core.js` brings them up to date in memory (hero fields, four tabs to three, `layout` and `href` on tables, sections grouped behind buttons), and the editor saves the new shape on the next publish with `site.schema = 3`. Tab ids did not change, so existing links keep working.

Post bodies accept `**bold**`, a blank line starts a new paragraph, and bare URLs become links. Photos and videos open in a full-screen viewer when clicked.

## What is shared between languages

Only words are per-language. Everything else is the same fact in both files and mirrors automatically as you edit, whichever language you happen to be editing:

- **Shared (synced):** dates, finish times, paces, distances, the "current role" flag, photos, videos, route maps, cover and profile images, icons, links (`href`), tab ids, post slugs, table layouts and the colour theme.
- **Per language (yours to translate):** titles, names, headings, organisations, locations, date *labels* like "May 2026 – Present", bodies, notes, bullets, paragraphs, chips, captions and tags.

How rows pair up: every race, post, experience entry and contact line carries a small `_id` (hidden in the editor) so the two files match exactly even when you add a race at the top, delete one in the middle, or reorder. A row added in one language appears in the other with its text blank, and visitors do not see it there until it is written; a row deleted disappears from both.

On Publish, any language whose file changed only through this mirroring is published too, so the two sites never disagree about a date or a photo.

## Colour theme

Open **Settings > Colour theme** in the editor. Enter any CSS colour — a hex code like `#001E44`, `001E44`, or `#5EC`, an `rgb(...)`, or a named colour — pick it from the swatch, or choose a preset. Tick **Blend into a second colour** for a gradient. The preview updates as you type; **Publish** makes it live.

It is stored as `site.theme = { "accent": "#001E44", "accent2": "#5AC8FA" }` in `content.js` (and mirrored into `content.ko.js` when you publish Korean). The site derives everything else from it: a darkened text-safe shade for links and small text (always ≥ 4.5:1 on white), a light tint for chips, and black or white for text placed on the accent itself, whichever reads better. **Reset to default** removes `site.theme` and the built-in navy (`#001E44`) returns.

## First-time editor setup

1. Create a GitHub fine-grained token at https://github.com/settings/personal-access-tokens/new
   - Repository access: **Only select repositories** → this repo
   - Permissions → Repository → **Contents: Read and write**
2. Open `admin.html` on the live site (or on `localhost`, see below). It shows **Set up access**.
3. Paste the token, choose a password (8+ characters, longer is safer), submit.

The editor encrypts the token with your password (PBKDF2, 600k iterations, AES-256-GCM) and commits the encrypted blob to `admin-config.js`. The password is never stored. To rotate the token or reset the password, click **Reset access** on the lock screen or in Settings and repeat setup with a new token.

The editor needs `https://` or `localhost` for the browser's crypto API. Locally, run:

```
python3 -m http.server 8000
```

and open http://localhost:8000/admin.html.

## Security notes

- `admin.html` and the encrypted vault are public, like every file on GitHub Pages. The password is the only thing standing between a visitor and edit access, so use a long passphrase.
- The token is scoped to this repository's contents only. If it leaks, revoke it in GitHub settings.
- Nothing runs server-side. Publishing is a commit made by your browser through the GitHub API, and uploaded photos and videos are commits too, so keep files reasonably small. The editor rejects anything over 40 MB.

## Domain

DNS for `mzkjack.com` at your registrar:

```
A     @    185.199.108.153
A     @    185.199.109.153
A     @    185.199.110.153
A     @    185.199.111.153
CNAME www  minjoonjkim.github.io
```

Then in the repo: Settings → Pages → Custom domain `mzkjack.com` → wait for the DNS check → tick **Enforce HTTPS**.
