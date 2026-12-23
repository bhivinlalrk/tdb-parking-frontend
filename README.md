# TDB Pilgrim Parking

A small app for pilgrims to book vehicle parking at the Travancore Devaswom Board base camps.
It has no real backend: a typed mock API inside the app will stand in for one.

## Run it

Needs Node 20 or later.

```bash
npm install
npm run dev        # start the app
npm test           # run the tests once
npm run build      # type-check and build for production
```

## Stack

React 18, TypeScript (strict), Vite, Tailwind CSS, TanStack Query, react-hook-form with yup, Vitest and React Testing Library.

## Folders

| Folder | Contents |
| --- | --- |
| `src/app/` | App shell and global styles |
| `src/i18n/` | All interface text |
| `src/test/` | Test setup |

`src/api/` (mock API), `src/features/` (UI) and `src/lib/` (helpers) arrive with P1.

## Pull requests

Links to the five PRs are added in the P5 PR.
