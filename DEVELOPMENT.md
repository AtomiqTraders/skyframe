# SKYFRAME — Development Log

## Architecture
- **Monorepo:** npm workspaces (`apps/web`, `apps/relay`, `packages/shared`)
- **Frontend & 3D Sim (`apps/web`):** Vite 8, React, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber, Drei, Rapier (`@dimforge/rapier3d-compat`), Zustand, Lucide Icons
- **Dual-Device Relay (`apps/relay`):** Node.js, TypeScript, `ws` WebSockets, `tsx`
- **Shared Protocol (`packages/shared`):** Common TypeScript contracts (`ControlInput`, `TelemetryFrame`, `DroneSpec`, `DeviceRole`, `FlightMode`, `CameraMode`)

## Current Stage
- **Phase 1 — Project Foundation** (Final Verification: Browser Preview & Git Checkpoint)

## Completed & Verified
- Repository inspected (`/workspaces/skyframe`, branch `main`, Node `v24.22.2`, npm `11.19.1`)
- Monorepo workspaces initialized (`@skyframe/shared`, `@skyframe/web`, `@skyframe/relay`)
- All Phase 1 dependencies installed (123 packages audited, 0 vulnerabilities)
- `@skyframe/web` strict TypeScript check and Vite production build verified
- `@skyframe/relay` strict TypeScript check and live `/health` smoke test on `:8787` verified
- Vite configured for Codespaces browser preview (`host: true`, `port: 5173`, `allowedHosts: true`)

## Pending Features
- Phase 2: 3D renderer, Rapier physics engine, first drone, flight controls, chase & FPV cameras
- Phase 3: Explorable 3D terrain, structures, vegetation, lighting, dynamic weather & wind
- Phase 4: Modular drone configs, customization, flight profiles, battery drain simulation
- Phase 5: Dual-device session rooms, QR + room code pairing, WebSocket sync, latency & reconnect
- Phase 6: Aerospace HUD, mobile dual-stick controller, live telemetry, settings
- Phase 7: Performance optimization, testing, production hosting

## Important Configuration
- Web dev server: `0.0.0.0:5173` (`npm run dev:web`)
- Relay server: `0.0.0.0:8787` (`npm run dev:relay`, health check at `/health`)

## Known Bugs
- None currently.

## Next Task
- Start `npm run dev:web`, verify live browser preview on phone, commit Phase 1 checkpoint, then begin Phase 2 (Core Simulation).
