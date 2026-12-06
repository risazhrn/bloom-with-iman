# v0.22.0 — Little Garden Sanctuary

Based on v0.21.0, with existing auth, entry formats and Supabase SQL retained.

## Feedback and deletion
- Shared FeedbackToast: success (sage), deletion (rose), failure/warning (warm amber), dismiss action, live announcements. Success messages expire after 4.2 seconds; failure/warning stay until dismissed or replaced. Mobile placement above bottom navigation; reduced-motion support.
- Feedback originates in useBloomData: demo mode acknowledges successful localStorage writes only; cloud mode acknowledges successful RPC/CRUD and completed pending queue. Errors do not show success, and cloud failures offer retry. A batch containing deletions receives a deletion message; simultaneous changes are grouped. Demo journal/notes feedback is debounced 700 ms. Cloud journal/notes keep the existing debounce. Other changes save immediately. Sync header retains pending/saving feedback.
- Target and progress deletion both require DeleteConfirm (native accessible dialog styled in the app; cancel initially focused; Escape/backdrop cancel). For activity deletion, cancel returns to history; confirm closes the dialog so feedback is visible. Target deletion warns about associated manual progress, not daily entries. Logout with pending changes uses a warning toast instead of browser alert.
- Separate queued goal patches prevent rapid edits from replacing an earlier unsent month patch. The existing optimistic state and retry queue remain; a failed write can still be reflected in the UI until retry/refresh, so failure messaging explicitly distinguishes pending changes from saved changes. Demo localStorage writes to different keys are not atomic.

## Design
- New optimized transparent WebP hero from the approved generated illustration; retained the old character on Login. New small SVG clouds, privacy, devices, delete basket and five garden growth stages (0%, 1–34%, 35–74%, 75–99%, ≥100%). Garden stages are decorative, numerical progress stays visible. No concept-board images embedded.
- More compact calendar, visible date cells and color-coded activity symbols, distinctive today vs selected state. Native date/select controls retained for compatibility.
- Pixel checkbox and sage completed states, journal tape accent, subtler frames and button corners, segmented goal progress appearance, sidebar gradient, compact Settings without duplicate welcome banner, login cloud accents and Google mark.
- Removed unused garden scene and redundant settings banner CSS. No new package dependencies or SQL migrations.

## Verification
- Node 22.16.0: TypeScript `tsc --noEmit` passes using baseline installed dependencies; `npm test` passes 19 tests, including 5 new feedback/garden/confirmation tests; CSS parsed by PostCSS; referenced assets checked. Confirmation test is structural, not a browser interaction test.
- Vite production build blocked in the evaluation environment by missing `@rollup/rollup-linux-x64-gnu` in baseline dependencies. Browser rendering, interactive modal focus/hover, actual Supabase requests, and mobile behavior are not verified. Please install platform dependencies with `npm ci` and test on the target machine.

## Manual QA checklist
1. Create, edit and delete a goal; cancel delete with button, Escape and backdrop. Confirm title/history behavior.
2. Add, edit and delete manual progress; cancel deletion returns to history. Confirm total and success toast.
3. Type in Journal and Home gratitude, toggle prayers/habits, edit calendar notes: success toast only after save.
4. Disconnect network and save: verify no success toast, retry after network returns, verify data persists after reload.
5. At 320/390/768/1024/1440px widths, check bottom nav clearance, modal scroll, calendar cells, long titles, hover/focus and toast dismissal. Check keyboard-only navigation.
6. Test local demo storage and real Supabase separately; verify previously existing SQL migrations are applied.
