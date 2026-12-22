# Sabah Akışım

A morning routine timer in Turkish, German and English. It walks you through your morning one step at a time, with a countdown for each step and an estimated finish time.

Live demo: https://sabah-akisim.netlify.app

## Why

A list of tasks does not tell you when you will be done. This page always shows three things: how long the routine takes, when you started and when you will finish.

## Features

- Add, edit, delete and reorder steps, each with a duration and any emoji you like
- Turkish, German and English. The default steps are translated, your own steps stay as you wrote them
- Focus view with one step, a circular countdown and a preview of the next step
- Pause, add one minute, or finish a step early
- The estimated finish time updates while you work
- Optional sound when time is up
- Steps and language are saved in the browser

## Limits

- Steps stay in one browser. They do not sync between devices.
- A running routine is lost if the page is reloaded.
- The page needs an internet connection, because Tailwind CSS, Tone.js and the font load from a CDN.

## Run it

Open `index.html` in a browser. There is no build step.

To run the tests:

```bash
npm install
npx playwright install chromium
npm test
```

## Structure

- `index.html`: the whole app
- `tests/smoke.mjs`: browser test
- `netlify.toml`: hosting settings
