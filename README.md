# VOLLEYBALL ARENA — Beta 0.1

PC and smartphone browser beta build based on v0.14.

## Run locally
```powershell
npm.cmd install
npm.cmd start
```
Open `http://localhost:3000`.

## Controls
- PC: WASD move, mouse look, Space jump, left mouse receive/spike, right mouse set/toss, F serve, Shift block/dive.
- Mobile: left virtual stick moves, drag the open play area to look, on-screen buttons for jump/receive/set/spike/serve/block/dive.
- Change the input scheme at any time from **設定** in the lobby or the in-game HUD. The first launch selects a default based on the device; the selection is saved in that browser.

## Hosting / beta notes
- Node.js server; use a host that supports persistent Node processes and WebSockets (for example Render Web Services).
- Build command: `npm install`
- Start command: `npm start`
- Set the service to use the platform-provided `PORT` environment variable (already supported).
- The current online room system is an in-memory two-player relay. It is suitable for limited beta testing, but rooms are lost on server restart and the server is not yet authoritative for ball physics, scoring, anti-cheat, or reconnection.
- For public beta, use HTTPS/WSS, add a privacy notice and basic moderation/reporting, and test mobile Safari/Chrome on real devices before announcing broadly.

## Current scope
This beta adds responsive mobile touch controls and a persistent PC/mobile control preference. It does not yet make the multiplayer simulation authoritative; treat public matchmaking as an early test feature.
