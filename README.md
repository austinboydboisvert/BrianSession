# Jumpseat — Standby Flight Finder

Jumpseat is a web app that helps airline employees flying standby (non-revenue) find the
flights and routes where they have the best chance of clearing the list — including
multi-leg itineraries with layovers — and see exactly why.

> **All data in this app is simulated.** Airports and flight durations are based on real
> public coordinates, but the airline, flights, employees, seat counts, and standby lists
> are deterministically generated mock data for demonstration purposes only. This project
> is not affiliated with, and does not use data from, any real airline.

## What it does

- Search any origin/destination pair across a 15-airport hub-and-spoke network.
- Finds nonstop and connecting itineraries (up to 2 layovers), respecting realistic
  minimum/maximum connection windows.
- Scores every leg — and every itinerary as a whole — with a **Very Likely / Likely /
  Unlikely / Very Unlikely** standby chance, based on projected open seats versus how
  many higher-priority employees are already on that flight's standby list.
- Lets you pick which mock employee profile you're "flying as" (priority tier +
  seniority), so you can see how boarding odds change across priority levels.
- Sorts results by best chance, most open seats, shortest trip, or earliest departure.
- Clearly highlights the start and end airport on every itinerary, with layovers shown
  in between.

## Tech stack

- React 19 + TypeScript, built with Vite
- Tailwind CSS 4 for styling
- Vitest for unit and integration tests
- No backend — all flight/seat/standby data is generated client-side by a seeded
  pseudo-random generator (`src/data/flightGenerator.ts`), so results are stable within
  a given day and shift naturally as the date rolls forward.

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Other scripts

```bash
npm run build     # type-check and produce a production build in dist/
npm run preview   # serve the production build locally
npm test          # run the unit + integration test suite (Vitest)
```

## How the standby-chance algorithm works

For each flight leg:

1. **Projected open seats** = cabin capacity minus the greater of (seats already
   booked) or (capacity × the route's typical load factor) — a rough estimate of how
   full the flight will be by departure.
2. **List position** = how many people on that flight's standby list outrank the
   selected employee (lower priority tier wins; seniority breaks ties within a tier).
3. **Margin** = projected open seats − people ahead of you. A bigger margin means a
   better chance, mapped to one of four labels.

For a connecting itinerary, the overall chance is the **weakest leg** — a great first
flight doesn't help if the connection is oversold.

See `src/lib/standby.ts` and `src/lib/routing.ts` for the full implementation, and their
matching test files for the behavior this is meant to guarantee.

## Project structure

```
src/
  data/          mock airports, employee pool, and the flight generator
  lib/           pure logic: types, standby-chance scoring, itinerary routing, formatting
  components/    UI components
  App.tsx        top-level page
```
