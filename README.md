# Star Cineplex Redesign (Concept)

A personal UI/UX concept that reimagines how moviegoers in Bangladesh find a showtime and pick a seat. It's built around the Star Cineplex showtimes page and uses live schedule data.

**Live site:** https://ibrahim-cinema-concept.netlify.app

## What it does
- **Homepage** with a film reel of what's showing now and coming soon
- **Branch map:** pick a cinema branch on an interactive 3D map
- **Lobby:** film cards flip open to show halls and showtimes for each date
- **Seat map:** live sold and available seats, with a 3D view of the screen from your seat
- **Demo checkout:** shows the full flow (no real payment)

## How it works
- `public/index.html` holds the whole front end: design, animations and booking flow.
- `netlify/functions/refresh.mts` runs **every hour** on Netlify. It fetches the latest public schedule and stores it.
- `netlify/functions/data.mts` serves that schedule to the site at `/api/data`. If a refresh fails, it keeps the last good copy.

## Tech
HTML, CSS, JavaScript, Netlify Functions and Netlify Blobs. Built with AI-assisted development (Claude).

## Note
This is an independent portfolio concept, not affiliated with or endorsed by Star Cineplex. Film posters aren't included in this repository; the live site shows them.
