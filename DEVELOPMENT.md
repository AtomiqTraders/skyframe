# SKYFRAME — Development Log

## Architecture
- **Monorepo:** npm workspaces (`apps/web`, `apps/relay`, `packages/shared`)
- **Frontend & 3D Sim (`apps/web`):** Vite 8, React, TypeScript, Tailwind CSS v4, Three.js, React Three Fiber, Drei, Rapier (`@dimforge/rapier3d-compat`), Zustand, Lucide Icons
- **Dual-Device Relay (`apps/relay`):** Node.js, TypeScript, `ws` WebSockets, `tsx` (planned Cloudflare Workers + Durable Objects free tier for Phase 5)
- **Shared Protocol (`packages/shared`):** Common TypeScript contracts (`ControlInput`, `TelemetryFrame`, `DroneSpec`, `DeviceRole`, `FlightMode`, `CameraMode`)

## Current Stage
- **Phase 2 — Core Simulation** (Deployed for live flight verification)

## Completed & Verified
- **Phase 1 Complete:** Monorepo workspaces, strict TypeScript builds, relay `/health` test, Cloudflare Workers deployment (`https://skyframe.atomiqtraders.workers.dev`)
- **Phase 2 Complete:**
  - `apps/web/src/store/flightStore.ts` (Zustand flight state, controls, wind, telemetry, baseline `SKY-5 Freestyle` spec)
  - `apps/web/src/simulation/DronePhysics.ts` (Rapier WASM fixed-timestep rigid-body physics, thrust, drag, wind, stabilize/acro PID, battery drain)
  - `apps/web/src/scene/DroneModel.tsx` & `TestField.tsx` (3D quadcopter with live spinning props, LEDs, takeoff pad, reference pylons)
  - `apps/web/src/scene/CameraRig.tsx` & `FlightScene.tsx` (Chase + FPV cameras synced to physics loop)
  - `apps/web/src/input/useFlightInput.ts`, `TouchControls.tsx`, `SimViewport.tsx` (Keyboard + dual-stick touch controls, live telemetry HUD)
  - Production build verified (`tsc --noEmit && vite build`)

## Pending Features
- Phase 3: Explorable 3D terrain, structures, vegetation, lighting, dynamic weather & wind
- Phase 4: Modular drone configs, customization, flight profiles, battery drain tuning
- Phase 5: Dual-device session rooms, QR + room code pairing, WebSocket sync, latency & reconnect
- Phase 6: Aerospace HUD, mobile dual-stick controller polish, live telemetry, settings
- Phase 7: Performance optimization, bundle splitting, testing, production polish

## Known Bugs
- None currently.

## Next Task
- Verify live Phase 2 flight on `https://skyframe.atomiqtraders.workers.dev`, then begin Phase 3 (Environment & World).
