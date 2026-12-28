# THE MAKOTO PROJECT

A 12-week self-development app for one person: daily habits, a journal, P.A.U.S.E practice, a weekly assessment, and analytics. After the first visit it runs without internet. All data stays on your device. There is no account, no backend, and no tracker.

**Open the app: https://arifmrzd.github.io/the-makoto-project/**

> Quiet mind. Strong will. Meaningful life.

The attitude it trains is inspired by the calm, independence, and empathy of Makoto Yuki in Persona 3. This is a personal project. It is not affiliated with Atlus or SEGA, and it uses no images, music, or text from the game.

## Language

The app speaks Indonesian and English, and opens in Indonesian. Press **English** on the first screen, or switch later in Profil > Pengaturan > Bahasa. In English, that page is Profile > Settings > Language. The app reloads in the new language and remembers it on this device.

Only the text that comes with the app is translated. Your own words stay the way you wrote them, including the name of a starter habit that you changed.

## Run it on a computer

You need [Node.js](https://nodejs.org) 22.22 or newer.

```powershell
npm install
```

```powershell
npm run build
```

```powershell
npm run preview
```

Open http://localhost:4173. Once the app has loaded, you can close the terminal. It still opens at that address, without a server and without internet. To give it an icon of its own, [install it](#install-it-on-a-device).

- **When it uses the internet:** during `npm install`, on the first visit to the hosted address, and to fetch a new version. At no other time.
- **Double-clicking `index.html` does not work.** Browsers do not let an app run straight from a file. Being offline is not the cause.
- **Other Vite projects use `localhost:4173` too.** For daily use, open https://arifmrzd.github.io/the-makoto-project/.

To change the code, use development mode at http://localhost:5173. Installation and offline use are turned off there.

```powershell
npm run dev
```

## Use the app

On the first visit the app asks for a display name, a motto, and a start date. Seven starter habits and the content of all 12 weeks are ready right after that.

| Page | What you find there |
| --- | --- |
| Home | Today's progress, the habit list, the focus of the day, your streak, the current week |
| Journey | 4 phases and 12 weeks: goal, guidance, tasks, signs of success, reflection |
| Habits | Add, edit, archive, and restore habits, and fill in missed days from the calendar |
| Journal | Write, search, and filter by mood, tag, and date. Entries save themselves as you type |
| Analytics | A weekly assessment of 7 dimensions, and charts of what you recorded |
| Profile | Personal Code, P.A.U.S.E, settings, data and backup |

A day counts as successful when at least 70% of the active habits are done. You can change this threshold in Profile > Settings.

The assessment is a personal reflection, not a diagnosis. If you have been feeling weighed down for a long time, talk to someone you trust or to a professional.

### Install it on a device

Open https://arifmrzd.github.io/the-makoto-project/ on that device, then:

- **Android, Chrome:** the three-dot menu, then Add to Home screen or Install app.
- **Computer, Chrome or Edge:** the install icon at the right end of the address bar.
- **iPhone, Safari:** the Share button, then Add to Home Screen. This has not been tested.

## Backups

**Your data exists only in the browser you use.** It is lost when you clear the site data, remove the browser, or use a private window. The browser may also delete it when the device runs out of space. There is no server, so only your own backup file can bring it back. Make a backup once a week.

Everything is in Profile > Data and backup:

- **Make a backup:** press Download backup. The file `makoto-backup-<date>.json` contains all data, including your journal, and it is not locked. Keep it where only you can open it, preferably not on this device.
- **Restore:** choose the file, check the preview, then agree. Restoring **replaces** all data on that device and does not merge. The app refuses a broken file or one from another app, and your old data stays untouched.
- **Move to another device or site address:** make a backup in the old place, then restore it in the new one. A backup made in one language also works in the other.
- **Start over:** deletes everything after you type DELETE. Only the language you chose stays.

## Publish it

Every push to the `main` branch runs the unit tests, builds the app, and publishes it to GitHub Pages. If a test or the build fails, the old version stays online. The steps are in [.github/workflows/deploy.yml](.github/workflows/deploy.yml).

To use another host, run `npm run build` and upload the content of the `dist/` folder to any static host.

- **HTTPS is required.** Without it, browsers refuse installation and offline use. The only exception is `localhost`.
- **A subfolder is fine**, for example `https://name.github.io/makoto/`. You do not need redirect rules.
- **Do not let the server cache `index.html` and `sw.js` for long.** The files in `assets/` are safe to cache, because their names change whenever their content changes.
- **Data belongs to the address.** A new domain starts empty. Make a backup at the old address first.
- **One domain, one storage.** All sites on `name.github.io` share the same browser storage. Clearing the site data of one clears it for all of them, and code on another site there can read this journal. Do not add third-party scripts there, or use a domain of your own.
- **Updates:** publish a new build. The next time the app opens, it says "A new version is ready". The old version keeps running until you press Reload, so your writing is never cut off.

This was tested on GitHub Pages, and on a local static server both at the root and in a subfolder.

## Limits of this version

- Reminders appear only while the app is open or still alive in the background. Scheduled notifications need a server, and this app has none.
- Data does not sync between devices.
- The description that browsers and search engines read is Indonesian in both languages, because it is fixed when the app is built.
- All tests ran in Chrome, at phone, tablet, and desktop sizes. Safari and Firefox are untested.

## For developers

| Document | Content |
| --- | --- |
| [docs/PRD.md](docs/PRD.md) | Scope and product rules |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Code layers, routes, languages, and the reason for each decision |
| [docs/DATABASE.md](docs/DATABASE.md) | Tables, migrations, backup format |
| [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) | Commands, tests, and evidence for the acceptance criteria |
| [docs/QA.md](docs/QA.md) | Release test report and a log of every control clicked |
