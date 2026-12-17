# Padiway

A free, open-source accessibility toolbar for the whole web. Built for cheap phones, slow networks and local languages.

- **Light:** about 12 KB gzipped. No tracking, no cookies, no analytics. The only extra request is a ~1 KB language file, and only when a visitor picks a language that is not built in.
- **27 languages**, with full right-to-left support for Arabic, Persian and Urdu. English, Indonesian and Arabic are built in; other languages load on demand (about 1 KB each).
- **For people new to the web:** an easy mode, and read-aloud on any text using the voices already on the phone.
- **Saves mobile data:** with data saver on, images load only when tapped.

**[Live demo](https://erdiprtm.github.io/padiway/demo/)**

## Install

One line, anywhere in your page:

```html
<script src="https://cdn.jsdelivr.net/gh/erdiprtm/padiway@v0.1.1/dist/padiway.min.js"></script>
```

Or self-host: copy `dist/padiway.min.js` and the `dist/i18n/` folder to your server.

With npm ([padiway on npm](https://www.npmjs.com/package/padiway)):

```bash
npm i padiway
```

```js
import { Padiway } from 'padiway';
new Padiway({ lang: 'en', position: 'left' });
```

React:

```jsx
import { PadiwayToolbar } from 'padiway/react';

<PadiwayToolbar position="left" />
```

## Options

| Script attribute | JS option | Default | What it does |
|---|---|---|---|
| `data-lang` | `lang` | page `lang`, then browser | Toolbar language code, e.g. `en`, `id`, `ar`, `hi`, `sw` |
| `data-position` | `position` | `right` | `left`, `right`, or `none` (use your own button) |
| `data-trigger` | `trigger` | — | CSS selector for your own button, e.g. `#a11y-btn` |
| `data-color` | `color` | `#1f4fd1` | Button and accent colour |
| `data-offset-x`, `data-offset-y` | `offsetX`, `offsetY` | `20` | Distance from the corner in px |
| `data-skip-link` | `skipLink` | `true` | Adds a "Skip to main content" link if the page has none |
| `data-auto="false"` | — | — | Load without starting, then call `new Padiway(options)` yourself |

API: `padiway.open()`, `close()`, `toggle()`, `reset()`, `set('textSize', 2)`, `setLanguage('hi')`, `destroy()`. Keyboard: `Alt + A` (ignored while typing in a field, so characters like ą and å still work).

Event: `document.addEventListener('padiway:change', (e) => console.log(e.detail))` fires with the current settings whenever they change.

## Features

| Feature | How it works |
|---|---|
| Profiles | One tap for a common need: low vision, older users, reading difficulty, motion sensitive |
| Text size (3 levels) | Scales text in px, so it works whether the site uses px, em or rem |
| Text spacing | More line, letter and word spacing (2 levels) |
| Contrast | High, dark and light |
| Easy mode | 48 px controls, underlined links, strong focus outline |
| Read aloud | Tap any text, or read the whole page. Uses the Web Speech API and the phone's own voice for the text's language. Adjustable speed |
| Data saver | Hides images and video behind a "Show image" button and holds back images that have not started loading |
| Readable font | Swaps to a plain, wide font. Icon fonts are kept |
| Stop motion | Ends CSS animations and transitions, pauses video |
| Reading guide | A highlight bar that follows the finger or pointer |
| Big cursor | A large, high-contrast pointer |
| Colors | Soft (less saturated) or gray, for people sensitive to strong colors |
| Align text | Turns justified text into start-aligned text, easier for dyslexic readers |
| Page outline | Jump to any heading |

Settings are saved per device in `localStorage` and follow the visitor across pages of your site.

## Languages

| Region | Languages |
|---|---|
| Built in | English, Bahasa Indonesia, العربية |
| Southeast Asia | Bahasa Melayu, Filipino, Tiếng Việt, ไทย, Basa Jawa, Basa Sunda |
| South Asia | हिन्दी, বাংলা, اردو |
| Middle East, Africa | فارسی, Türkçe, Kiswahili |
| East Asia | 中文（简体）, 日本語, 한국어 |
| Americas, Europe | Español, Português, Français, Deutsch, Italiano, Nederlands, Polski, Русский, Українська |

Translations other than English are drafts and still need review by native speakers. Corrections are very welcome.

Files:

- `dist/padiway.min.js`: English, Indonesian and Arabic built in. Other languages load from `dist/i18n/<code>.js` next to it, only when picked.
- `dist/padiway.all.min.js`: all 27 languages in one file (about 24 KB gzipped). No extra requests; use it offline or on an intranet.

## Add a language

```js
Padiway.addLanguage('hi', { title: 'सुलभता', textSize: 'टेक्स्ट का आकार' /* ... */ }, 'हिन्दी');
```

Missing strings fall back to English. To add one to the package, add it to [`scripts/i18n.py`](scripts/i18n.py), run `python3 scripts/i18n.py`, and open a pull request. Wanted next: Hausa, Amharic, Yoruba, Burmese, Khmer, Nepali, Tamil, Telugu, Marathi, Punjabi.

## Pro

Pro is an optional paid plan, one flat price per site. Add your license key and the toolbar loads a small add-on (`dist/pro.js`, about 4 KB compressed) only on your site:

```html
<script src="https://cdn.jsdelivr.net/gh/erdiprtm/padiway@v0.1.1/dist/padiway.min.js"
  data-key="pw_your_key" data-brand-name="Your Brand" data-brand-logo="https://your.site/logo.svg" data-brand-url="https://your.site" defer></script>
```

| Script attribute | JS option | What it does |
|---|---|---|
| `data-key` | `key` | Your Pro license key. Without a valid key for this domain, Padiway stays the free version |
| `data-brand-name`, `data-brand-logo`, `data-brand-url` | `brandName`, `brandLogo`, `brandUrl` | Your brand in the panel footer, in place of the Padiway credit |
| `data-api` | `api` | Pro API address, only if you run your own |

Pro adds:

- **Describe image**: visitors tap an image to hear a short AI description in their language.
- **Simplify page**: visitors get a short, plain-language version of the page to read or hear.
- **Usage stats**: counts of which tools visitors turn on, with no cookies, visitor IDs or personal data. See them at `dashboard.html` with your dashboard token.

AI answers are labeled as AI-made. The page itself is never changed. The API is a Cloudflare Worker in [`worker/`](worker/).

## What Padiway is not

Padiway lets visitors adjust a page to their needs. It does **not** make a site accessible or compliant on its own, and it never rewrites your content behind the scenes. Fix issues in your code too: alt text, labels, headings, contrast, keyboard access. Tools like [axe](https://github.com/dequelabs/axe-core) and [WAVE](https://wave.webaim.org/) help.

## Develop

```bash
npm install
npm run build
npm run dev   # then open http://localhost:4455/demo/
```

The toolbar UI lives in a Shadow DOM, so your CSS and ours never clash. Page features are CSS classes on `<html>` (`pw-*`) plus one `<style id="padiway-page">`.

## License

MIT.
