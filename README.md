# SKYFRAME — Browser-Based 3D Drone Flight Simulator

Real-time browser-based 3D drone flight simulator with fixed-timestep Rapier physics, procedural terrain, dynamic weather, modular drone tuning, and dual-device mobile RC pairing over Cloudflare Workers + Durable Objects.

**Live:** https://skyframe.atomiqtraders.workers.dev

## Features
- **120 Hz Rapier Physics:** Thrust vectoring, gravity, aerodynamic drag, Stabilize/Acro modes, wind gusts, trimesh terrain/structure collisions, 4S LiPo battery drain.
- **3D World & Weather:** Procedural terrain, runway, helipad, hangar, ATC tower, flight gates, wind turbines, instanced forest, 5 weather presets (`CLEAR`, `OVERCAST`, `GALE`, `DUSK`, `NIGHT`).
- **Modular Hangar:** 4 presets (`SKY-5 Freestyle`, `SKY-Race X`, `SKY-Cine 3`, `SKY-LR7 Cruiser`) + live physics tuning sliders.
- **Dual-Device RC Link:** QR / room code pairing over Cloudflare Durable Objects WebSockets with RTT latency & auto-reconnect.
- **Aerospace HUD & Settings:** Compass tape, artificial horizon, pitch ladder, speed/alt/V-S strips, metric/imperial units, live FOV, shadows.

## Controls
`SPACE` Arm/Disarm · `W/S` Throttle · `A/D` Yaw · `Arrows` Pitch/Roll · `C` Camera · `M` Mode · `R` Reset

## Local Dev
`npm install && npm run dev:web`
