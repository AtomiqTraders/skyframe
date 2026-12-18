# SKYFRAME — Development Log

## Architecture
- **Monorepo:** npm workspaces (`apps/web`, `apps/relay`, `packages/shared`) + Cloudflare Worker (`worker/index.ts`)
- **Frontend & 3D Sim (`apps/web`):** Vite 8, React, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber, Drei, Rapier (`@dimforge/rapier3d-compat`), Zustand, Lucide Icons, `qrcode`
- **Dual-Device Relay (`worker/index.ts`):** Cloudflare Workers + SQLite-backed Durable Objects (`RelayRoom`, WebSocket Hibernation API, $0 free tier)
- **Shared Protocol (`packages/shared`):** Common TypeScript contracts (`ControlInput`, `TelemetryFrame`, `DroneSpec`, `DeviceRole`, `FlightMode`, `CameraMode`)

## Current Stage
- **Phase 6 Complete** — Ready for Phase 7 (Performance Optimization & Final Production Polish)

## Completed & Verified
- **Phase 1:** Monorepo foundation, strict TypeScript, Cloudflare Workers deployment (`https://skyframe.atomiqtraders.workers.dev`)
- **Phase 2:** Rapier fixed-timestep physics, 3D quadcopter, Chase + FPV cameras, keyboard + touch flight controls
- **Phase 3:** Procedural 3D terrain + trimesh collision, hangar/ATC/outposts/gates/wind turbines, instanced trees, 5 weather presets + rain + dynamic wind gusts
- **Phase 4:** 4 modular drone presets (`SKY-5 Freestyle`, `SKY-Race X`, `SKY-Cine 3`, `SKY-LR7 Cruiser`) + live Hangar physics tuning drawer
- **Phase 5:** Cloudflare Durable Objects WebSocket relay (`/ws/:room`), QR code + room code pairing modal, auto-reconnect, RTT latency meter, dedicated mobile RC controller view
- **Phase 6:** Aerospace HUD (`AerospaceHud.tsx`: scrolling compass tape, pitch ladder & artificial horizon, speed/throttle & altitude/V/S tapes, low-battery alert), persistent `settingsStore.ts` & `SettingsDrawer.tsx` (HUD toggles, metric/imperial units, live FOV, dynamic shadows)

## Pending Features
- Phase 7: Bundle code-splitting (Three.js / Rapier chunks), PWA metadata/manifest, README update, final verification

## Known Bugs
- None currently.

## Next Task
- Phase 7: Code-splitting, performance tuning, and final documentation.
