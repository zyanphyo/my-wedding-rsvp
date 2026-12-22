# Zay & Su — Wedding RSVP

Romantic pink multi-step wedding invitation and RSVP website for **Zay Yar Phyo & Su Nandar Aung** (January 17, 2027).

Built with HTML, CSS, and Vanilla JavaScript. Data is stored in Google Sheets via Google Apps Script. Hosted as a static site on Vercel.

## Features

- Full-screen journey: Welcome → RSVP form → Thank you
- Myanmar invitation page at `/my`
- Combined RSVP form: name, attendance, guest count, optional wish/message, submit
- Wishes box appears on the thank-you page after a guest submits
- Wedding wishes are saved from the RSVP message when a guest fills it in
- Pink romantic theme with shapes, love imagery, and soft animations
- Looping background music with mute toggle
- Countdown, Google Maps directions, confetti on thank-you
- Mobile-first responsive layout

## Project structure

```
├── index.html
├── my/index.html          # Myanmar invitation at /my
├── docs/my/               # Myanmar invitation copy
├── css/
│   ├── theme.css          # Color tokens (change palette here)
│   ├── style.css
│   ├── my.css             # Myanmar invitation card
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── config.js          # Wedding details + API URL
│   ├── app.js
│   ├── navigation.js
│   ├── animations.js
│   ├── music.js
│   ├── rsvp.js
│   ├── wishes.js
│   ├── my-invitation.js
│   └── api.js
├── assets/
│   ├── audio/background.mp3
│   ├── flowers/
│   └── love/
├── google-apps-script/
│   ├── Code.gs
│   └── README.md
└── README.md
```

## Local development

No build step. Serve the folder over HTTP (needed for some browsers with modules/audio):

```bash
npx --yes serve .
```

Or open with any static server / Live Server extension. Then visit the printed local URL.

Without `apiUrl` configured, RSVP and wishes run in **demo mode** (success responses, no sheet writes).

## Configure wedding information

Edit [`js/config.js`](js/config.js):

- Couple names, date, time, venue, Maps URL
- `maxGuests`, `messageMaxLength`
- Copy strings for welcome / thank-you
- `apiUrl` after Apps Script deploy
- Music volume (`musicVolume`, default `0.5`)

## Retheme colors

Edit **only** [`css/theme.css`](css/theme.css). All UI colors use CSS variables such as `--color-primary`, `--color-bg`, `--color-love`.

## Background music

Place your track at:

```
assets/audio/background.mp3
```

Rename your file to `background.mp3` — the path is fixed in config. The site tries to autoplay on load; if the browser blocks it, music starts on the first tap anywhere. Mute preference is stored in `localStorage`.

## Google Sheets + Apps Script

Follow [`google-apps-script/README.md`](google-apps-script/README.md) to:

1. Create **RSVPs** and **Wishes** sheets
2. Deploy `Code.gs` as a web app (Anyone access)
3. Paste the web app URL into `WeddingConfig.apiUrl` in `js/config.js`

### Approve wishes

In the Wishes sheet, set `status` to `approved`. Pending and rejected wishes never appear on the site.

## GitHub + Vercel

1. Create a GitHub repository and push this project
2. In [Vercel](https://vercel.com): **Add New Project** → import the repo
3. Framework preset: **Other** (static)
4. Root directory: project root (contains `index.html`)
5. Deploy — no build command required

After deploy, set production `apiUrl` in `js/config.js` and redeploy (or edit and push).

## Troubleshooting

| Issue | Fix |
| --- | --- |
| Music does not play | Tap anywhere once (browser autoplay policy); or use the music button |
| RSVP says API not configured | Set `apiUrl` in `js/config.js` |
| CORS / failed fetch to Apps Script | Redeploy web app as **Anyone**; use the `/exec` URL |
| Wishes not showing | Approve rows in Sheets (`status = approved`) |
| Duplicate RSVP blocked | Clear `localStorage` key `wedding_rsvp_submitted` for testing |

## License

Personal wedding project for Zay & Su.
