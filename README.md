# Star Cineplex Redesign (Concept)

A personal UI/UX concept that reimagines how moviegoers in Bangladesh find a showtime and pick a seat. It's built around the Star Cineplex showtimes page and runs on **real, live schedule data**.

**Live site:** https://ibrahim-cinema-concept.netlify.app

## Live data, refreshed every hour
The site isn't a static mock-up. Every hour it automatically fetches the latest public schedule, so visitors see actual films, dates, showtimes and sold seats. The data is at most about **1 hour behind** the official schedule. If a refresh fails, the site keeps showing the last good copy instead of breaking.

## What it does
- **Homepage** with a film reel of what's showing now and coming soon
- **Branch map:** pick a cinema branch on an interactive 3D map
- **Lobby:** film cards flip open to show halls and showtimes for each date
- **Seat map:** real sold and available seats, with a 3D view of the screen from your seat
- **Demo checkout:** shows the full booking flow (no real payment)

## How it works
- `public/index.html` holds the whole front end: design, animations and booking flow.
- `netlify/functions/refresh.mts` runs **every hour** on Netlify. It fetches the latest public schedule and stores it.
- `netlify/functions/data.mts` serves that stored schedule to the site at `/api/data`.

## Tech
HTML, CSS, JavaScript, Netlify Functions (scheduled) and Netlify Blobs. Built with AI-assisted development (Claude).

## Note
This is an independent portfolio concept, not affiliated with or endorsed by Star Cineplex. Film posters aren't included in this repository; the live site shows them.
