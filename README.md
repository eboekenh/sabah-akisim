# Sabah Akışım

A routine timer in Turkish, German and English. It started with my morning routine and now holds as many routines as you like. It walks you through a routine one step at a time, with a countdown for each step and an estimated finish time.

Live demo: https://meineroutinen.netlify.app

## Why

A list of tasks does not tell you when you will be done. This page always shows three things: how long the routine takes, when you started and when you will finish.

## Features

- Several routines, each with its own name, emoji and steps
- Add, edit, delete and reorder steps, each with a duration and any emoji you like
- Night mode, switched on with the moon button
- Turkish, German and English. The default steps are translated, your own steps stay as you wrote them
- Focus view with one step, a circular countdown and a preview of the next step
- Pause, add one minute, skip a step, go back, or finish early
- A short tune and animation when a step is done
- The estimated finish time updates while you work
- Sounds can be turned off
- Routines, language and night mode are saved in the browser

## Decisions and lessons

**Why this stack:** One HTML file with Tailwind and plain JavaScript. There is no build tool to maintain. React would have been the alternative, but the app has only three views.

**What was difficult:** The countdown could fall behind when the phone screen was locked, because browsers slow timers down. It now calculates the time from the clock.

**A decision with a cost:** Steps are saved in the browser, so no account is needed. The cost is that they do not sync between devices.

**What I would do differently:** Plan for several languages from the start. Adding them later meant touching almost every text in the code.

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
