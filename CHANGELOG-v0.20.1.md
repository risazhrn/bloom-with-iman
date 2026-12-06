# Bloom with Iman v0.20.1 — Responsive & UI cleanup

Base: v0.20.0. No database migrations, storage keys, authentication, or goal calculation changes.

## UI changes
- Dashboard: use 3 columns on wide desktop, 2 on intermediate desktop, and 1 on smaller screens; give monthly goals the available space. Remove decorative window, duplicate mosque in banner, footer illustration, extra sparkle, separate home flower scene, and sidebar bottom flowers. Keep brand and main motivation artwork.
- Worship and journal: shrink-safe columns, status selects, mood states, textarea line height, card wrapping.
- Calendar: preserve selected state under hover, adjust narrow cell spacing and wrap marks, stack details on narrower screens.
- Goals and settings: wrap long user content, controls and badges, prevent icon-only buttons from stretching, improve small-screen summary and action layout.
- Modal: explicit viewport centering, independent scrolling body, always-visible heading and close control, document scroll lock, Escape and backdrop handling, unique accessible title and restoration of focus to an existing opener.
- Hover: pointer-capability media queries for hover effects; preserve active navigation, selected calendar and mood states. Default pixel asset size no longer overrides more specific component sizing.
- Remove 46 unused/redundant image files (1,521,096 bytes); keep 40 active images. No active feature component deleted. Keep prior version audit documentation as history.

## Verification
- TypeScript `tsc --noEmit`: pass.
- `npm test`: 14/14 pass, including a new static + dynamic image reference check.
- All seven CSS source files parsed successfully with PostCSS.
- Vite production build not verified: the original archive contains Windows-only native dependencies and installation of Linux dependencies failed in this environment. The Chromium environment also blocked local navigation, so visual and interaction tests could not be completed. Cloud login/sync was not tested.
- Package excludes generated `dist`, `node_modules`, and `.git`. Use Node.js 22.12+ and `npm ci` to install dependencies for your own OS.

## Manual UI acceptance checklist
1. Test all pages at widths 320, 360, 390, 768, 1024, 1280, 1440 and 1920 px, plus landscape phone. Check for horizontal overflow and overlap.
2. On Home, check long greetings, menstrual mode counts, calendar, select menus and long goal titles.
3. On Goals, create a target, record progress, edit and delete a history item, edit a goal, and open long histories. Check that dialog stays within viewport, body scrolls, close button is visible, and Escape/backdrop close returns focus.
4. On desktop, hover active navigation, selected calendar and selected mood controls. On mobile, verify tap does not leave hover styles active.
5. Run `npm ci`, `npm test`, `npm run build`, `npm run dev`. Confirm cloud login and sync separately with your existing `.env.local`.

## Removed image paths

- pixel/ref-rug.webp
- pixel/new-target.svg
- pixel/scene-lantern.webp
- pixel/scene-fasting.webp
- pixel/mood-1.svg
- pixel/ref-sunrise.webp
- pixel/ref-navtarget.webp
- pixel/new-garden.webp
- pixel/ref-flowers.webp
- pixel/window.webp
- pixel/logo.webp
- pixel/mood-3.svg
- pixel/ref-sun.webp
- pixel/mood-4.svg
- pixel/new-iftar.webp
- pixel/ref-calendar.webp
- pixel/ref-heart.webp
- pixel/ref-settings.webp
- pixel/cozy.webp
- pixel/new-check.svg
- pixel/ref-target.webp
- pixel/ref-journal.webp
- pixel/scene-writing.webp
- pixel/mood-2.svg
- pixel/ref-cloud.webp
- pixel/ref-home.webp
- pixel/ref-logo.webp
- pixel/ref-girl.webp
- pixel/scene-tulip.webp
- pixel/scene-writing-new.webp
- pixel/girl.webp
- pixel/mood-5.svg
- pixel/ref-sunset.webp
- pixel/flowers.webp
- pixel/mood-0.svg
- pixel/ref-mosque.webp
- pixel/ref-window.webp
- pixel/v17/window-night.png
- pixel/v17/cozy-cat.png
- pixel/v15/girl.png
- pixel/v15/garden.png
- pixel/v15/cozy.png
- pixel/v15/mosque.png
- pixel/v15/empty-goal.png
- pixel/v15/window.png
- pixel/v16/garden-scene.webp
