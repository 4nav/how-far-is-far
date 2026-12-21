# How far is far?

A pixel-art space trip from Earth to Proxima Centauri that shows you the universe, and puts into perspective how small we are as humans.

**[Play it here](https://how-far-is-far-one.vercel.app)**

## Quick start

Open the link above.
Arrow keys or the Prev/Next buttons fly the ship to the next stop. Click any planet in the bar at the bottom to jump straight there.

## Features

- Ten stops from Earth to Proxima Centauri. Each flight is a short asteroid-dodging minigame, and if you've flown a route clean, it can be skipped on autopilot the next time.

- Travel time to every stop at light speed, Voyager 1's speed, a passenger jet, or walking. Walking to Proxima takes about 916 million years.

- Distances in km, Smoots, Earth diameters, or Harvard Bridge lengths.

- A message screen: send a note to any stop and watch it cross space, with a time scale from real time up to one second per year.

- A scale map you can pan and zoom, so you can see how little room the planets take up next to the stars.

- A mission board that unlocks once you've visited every stop. Finish all the deliveries and you get a card for each planet with your stats.

- Progress and stats are saved in your browser.

## Run it locally

Needs Node 22 (built and tested with 22.23). No environment variables.

```bash
git clone https://github.com/4nav/how-far-is-far
cd how-far-is-far
npm install && npm run dev
```

Then open http://localhost:5173. `npm run build` makes a production build in `dist/`.

Built for Hackclub terra W9
