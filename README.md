# TDB Pilgrim Parking

A small app for pilgrims to book vehicle parking at the Travancore Devaswom Board base camps.
It has no real backend: a typed mock API inside the app will stand in for one.

## Run it

Needs Node 20 or later.

```bash
npm install
npm run dev        # start the app
npm test           # run the tests once
npm run lint       # check the code with ESLint
npm run build      # type-check and build for production
```

## Stack

React 18, TypeScript (strict), Vite, Tailwind CSS, TanStack Query, react-hook-form with yup, Vitest and React Testing Library.

## The mock API

It keeps its data in memory, so refreshing the page clears all bookings. Every call takes 200 to 1500 ms and 20% of them fail. Of the failed bookings and cancellations, half were saved and lost only their response. The defaults are in `src/api/mockApi.ts`.

Booking asks for a code to verify the mobile number. This is a sample: no SMS is sent, any 6 digits are accepted, and this call never fails.

## Checks

GitHub Actions runs the lint, build and tests on every pull request and on `main`.

## Folders

| Folder | Contents |
| --- | --- |
| `src/api/` | Mock API, its types, error codes and seed data |
| `src/app/` | App shell, navigation, language switch and global styles |
| `src/features/booking/` | Booking and My bookings pages |
| `src/features/shared/` | Buttons, fields, dialog and messages used by both pages |
| `src/i18n/` | All interface text, in English and Malayalam |
| `src/lib/` | Helpers for Indian time, formatting, phone and vehicle numbers |
| `src/test/` | Test setup |

## Pull requests

1. [Window list and booking form](https://github.com/bhivinlalrk/tdb-parking-frontend/pull/1)
2. [Shareable filters](https://github.com/bhivinlalrk/tdb-parking-frontend/pull/2)
3. [Safe submit](https://github.com/bhivinlalrk/tdb-parking-frontend/pull/3)
4. [My bookings and cancellation](https://github.com/bhivinlalrk/tdb-parking-frontend/pull/4)
5. [Accessibility and Malayalam](https://github.com/bhivinlalrk/tdb-parking-frontend/pull/5)
6. [Code quality, vehicle types, sample OTP and banner](https://github.com/bhivinlalrk/tdb-parking-frontend/pull/6)
