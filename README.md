# UNSW Campaign Prototype

An interactive React, TypeScript, Tailwind CSS, Framer Motion, and React Router prototype for two connected FYP campaign experiences:

- `Micro Proof Wall`: a macro-to-micro evidence wall for the line "See the Big, See the Micro".
- `UNSW Student ID Portal`: a mock student portal where users create a Student ID and complete four assignment-style challenges.

## Run Locally

```bash
npm install
npm run dev
```

The app uses front-end mock data only. No backend is required.

## Routes

- `#/` opens the Micro Proof Wall.
- `#/portal` opens the UNSW Student ID Portal.

## Build

```bash
npm run build
```

In this Codex desktop environment, the local tool binaries can also be run directly:

```bash
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\vite.cmd build --configLoader native
```

## Static Preview

`preview.html` is a generated single-file preview for opening directly in a browser without a dev server. Rebuild the app first, then regenerate the preview HTML if code changes.

## Asset Replacement

The portal hero references this placeholder path:

```text
/assets/unsw-campus-hero.jpg
```

Place replacement assets in `public/assets/`. If the image is missing, the page falls back to a dark red and charcoal gradient.

## Reset LocalStorage

The portal stores the mock account, Student ID, campaign deadline, assignment progress, hints, opened references, and completion time in `localStorage` under:

```text
unswStudentPortalState
```

To reset manually, run this in the browser console:

```js
localStorage.removeItem("unswStudentPortalState");
location.reload();
```

The dashboard also includes a `Reset Demo` button.

## Demo Mode

The portal includes a subtle `Demo Unlock` action for FYP presentation emergencies. It creates or reuses a mock account, completes all four assignments, opens sample references, and jumps to the final report.

## Shared 30-Day Deadline

The campaign opens on 12 May 2026 and runs for 30 days. All four assignments share the same fixed campaign deadline, including locked assignments. Outside that campaign period, the website remains accessible, but assignment challenge content cannot be opened.
