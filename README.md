# Voltline

Frontend-only smart home dashboard. Live (simulated) sensor readings, room-by-room device control, energy history, alerts, and MQTT-style logs — all in the browser.

Built as a portfolio project for an ECE → frontend transition: the UI looks like a product; the `/lib` layer is plain TypeScript you can walk through in an interview.

## Screenshots

| Overview | Energy | Room detail |
|----------|--------|-------------|
| ![Overview](public/screenshots/overview.png) | ![Energy](public/screenshots/energy.png) | ![Bedroom](public/screenshots/bedroom.png) |

Files live in `public/screenshots/` — use `overview.png` as the main portfolio thumbnail.

## Features

- **Overview** — live power, today’s kWh, estimated monthly bill (₹ slabs), average temperature, devices on, 2-minute power chart, room quick toggles
- **Rooms** — cards per zone; detail page with toggles, brightness, AC setpoint, fan speed, live climate chart
- **Energy** — 30-day kWh history (seeded, stable), usage by room / device type, top loads, step-by-step slab bill
- **Alerts** — high temp, geyser runtime, door open at night, high power; mark read + filter
- **Logs** — `home/kitchen/temp` style topics with JSON payloads; pause / filter by room
- **Settings** — rate slabs, thresholds, °C/°F, light/dark/system, reset localStorage

No backend. Device state and settings persist in `localStorage`. Sensors update every 3 seconds via `lib/simulator.ts`.

## Tech stack

- Next.js (App Router) · TypeScript · Tailwind CSS
- React Context + localStorage
- Recharts · lucide-react
- Vitest (bill + alert rules)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm test      # unit tests
npm run build # production build
```

## Project map (interview notes)

| Path | Role |
|------|------|
| `src/types` | Domain shapes: Room, Device, Alert, Settings |
| `src/data` | Seed rooms, default slabs, seeded 30-day energy |
| `src/lib/simulator.ts` | Sensor drift, AC cooling, MQTT-style log builder |
| `src/lib/bill.ts` | Slab electricity math (pure, tested) |
| `src/lib/alerts.ts` | Alert rules (pure, tested) |
| `src/context/HomeContext.tsx` | App state, timer, persistence |
| `src/components` | Reusable UI + charts + shell nav |
| `src/app/*` | Pages |

## How it would work with real hardware

```
ESP32 / MCU  →  sensors + relays
      ↓ MQTT (Wi-Fi)
MQTT broker (e.g. Mosquitto / HiveMQ)
      ↓
API / bridge (Node, Go, or cloud IoT)
      ↓ WebSocket or REST
This dashboard (replace simulator with live feed)
```

1. Each microcontroller publishes topics like `home/kitchen/temp` with `{"value":31.2,"unit":"C"}`.
2. A small backend subscribes, stores latest readings, and exposes them to the web app.
3. Device commands go the other way: UI → API → MQTT → MCU GPIO / IR / relay.
4. In this portfolio build, `simulateTick` + `buildSensorLogs` stand in for that pipeline so the UI is fully demoable offline.

## Deploy on Vercel

1. Push this repo to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Framework preset: Next.js. Build command: `npm run build`.
4. Deploy — no env vars required.

## License

MIT
