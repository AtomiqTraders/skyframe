import RAPIER from "@dimforge/rapier3d-compat";
import * as THREE from "three";
import type { ControlInput, DroneSpec, TelemetryFrame } from "@skyframe/shared";
import type { WindVector } from "../store/flightStore";
import {
  WEATHER_PRESETS,
  getAllStaticColliders,
  getTerrainHeight,
  type WeatherPreset,
} from "../world/worldData";
import { buildTerrainMeshData } from "../world/terrainGeometry";

const FIXED_DT = 1 / 120;
const RAD2DEG = 180 / Math.PI;
const DEG2RAD = Math.PI / 180;

let rapierInitPromise: Promise<void> | null = null;
function ensureRapier(): Promise<void> {
  if (!rapierInitPromise) {
    rapierInitPromise = RAPIER.init();
  }
  return rapierInitPromise;
}

export interface DronePose {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  linearVelocity: THREE.Vector3;
}

export class DronePhysicsEngine {
  private world: RAPIER.World;
  private body: RAPIER.RigidBody;
  private collider: RAPIER.Collider;
  private spec: DroneSpec;
  private accumulator = 0;
  private simTime = 0;
  private batteryPct = 100;
  private currentWind: WindVector = { x: 0, y: 0, z: 0 };

  private readonly prevPos = new THREE.Vector3(0, 0.2, 0);
  private readonly currPos = new THREE.Vector3(0, 0.2, 0);
  private readonly prevQuat = new THREE.Quaternion();
  private readonly currQuat = new THREE.Quaternion();

  private readonly tmpPos = new THREE.Vector3();
  private readonly tmpQuat = new THREE.Quaternion();
  private readonly tmpInvQuat = new THREE.Quaternion();
  private readonly tmpVel = new THREE.Vector3();
  private readonly tmpAngVel = new THREE.Vector3();
  private readonly tmpLocalAng = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3();
  private readonly tmpFwd = new THREE.Vector3();
  private readonly tmpRelVel = new THREE.Vector3();
  private readonly tmpTorque = new THREE.Vector3();
  private readonly tmpEuler = new THREE.Euler(0, 0, 0, "YXZ");

  private constructor(spec: DroneSpec) {
    this.spec = spec;
    this.world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    this.world.timestep = FIXED_DT;

    const terrain = buildTerrainMeshData();
    const terrainDesc = RAPIER.ColliderDesc.trimesh(
      terrain.vertices,
      terrain.indices
    )
      .setFriction(0.95)
      .setRestitution(0.02);
    this.world.createCollider(terrainDesc);

    const floorDesc = RAPIER.ColliderDesc.cuboid(1000, 0.5, 1000)
      .setTranslation(0, -2.5, 0)
      .setFriction(0.95);
    this.world.createCollider(floorDesc);

    for (const box of getAllStaticColliders()) {
      const staticDesc = RAPIER.ColliderDesc.cuboid(
        box.halfExtents[0],
        box.halfExtents[1],
        box.halfExtents[2]
      )
        .setTranslation(box.position[0], box.position[1], box.position[2])
        .setFriction(0.8)
        .setRestitution(0.08);
      this.world.createCollider(staticDesc);
    }

    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(0, 0.2, 0)
      .setLinearDamping(0.12)
      .setAngularDamping(1.4)
      .setCanSleep(false);
    this.body = this.world.createRigidBody(bodyDesc);

    const colDesc = RAPIER.ColliderDesc.cuboid(0.22, 0.08, 0.22)
      .setMass(spec.massKg)
      .setFriction(0.92)
      .setRestitution(0.02);
    this.collider = this.world.createCollider(colDesc, this.body);
  }

  static async create(spec: DroneSpec): Promise<DronePhysicsEngine> {
    await ensureRapier();
    return new DronePhysicsEngine(spec);
  }

  updateSpec(spec: DroneSpec): void {
    this.spec = spec;
    this.collider.setMass(spec.massKg);
  }

  reset(): void {
    this.body.setTranslation({ x: 0, y: 0.2, z: 0 }, true);
    this.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.body.resetForces(true);
    this.body.resetTorques(true);
    this.prevPos.set(0, 0.2, 0);
    this.currPos.set(0, 0.2, 0);
    this.prevQuat.identity();
    this.currQuat.identity();
    this.accumulator = 0;
    this.batteryPct = 100;
  }

  step(
    deltaSec: number,
    input: ControlInput,
    baseWind: WindVector,
    weatherPreset: WeatherPreset = "clear"
  ): TelemetryFrame {
    const clampedDt = Math.min(deltaSec, 0.05);
    this.accumulator += clampedDt;

    const gustStrength = WEATHER_PRESETS[weatherPreset].gustStrength;

    while (this.accumulator >= FIXED_DT) {
      const tBefore = this.body.translation();
      const rBefore = this.body.rotation();
      this.prevPos.set(tBefore.x, tBefore.y, tBefore.z);
      this.prevQuat.set(rBefore.x, rBefore.y, rBefore.z, rBefore.w);

      this.simTime += FIXED_DT;
      this.currentWind = this.computeDynamicWind(baseWind, gustStrength);
      this.stepSub(input, this.currentWind);

      const tAfter = this.body.translation();
      const rAfter = this.body.rotation();
      this.currPos.set(tAfter.x, tAfter.y, tAfter.z);
      this.currQuat.set(rAfter.x, rAfter.y, rAfter.z, rAfter.w);

      this.accumulator -= FIXED_DT;
    }

    return this.buildTelemetry(input, this.currentWind);
  }

  private computeDynamicWind(base: WindVector, gust: number): WindVector {
    const t = this.body.translation();
    const altFactor = 1 + Math.min(1.1, Math.max(0, t.y) * 0.012);
    const gx =
      (Math.sin(this.simTime * 0.7 + t.x * 0.02) * 0.65 +
        Math.sin(this.simTime * 1.9 + t.z * 0.03) * 0.35) *
      gust;
    const gz =
      (Math.cos(this.simTime * 0.55 + t.z * 0.02) * 0.65 +
        Math.sin(this.simTime * 1.4 - t.x * 0.025) * 0.35) *
      gust;
    const gy = Math.sin(this.simTime * 1.2 + t.x * 0.015) * gust * 0.16;

    return {
      x: (base.x + gx) * altFactor,
      y: base.y + gy,
      z: (base.z + gz) * altFactor,
    };
  }

  private stepSub(input: ControlInput, wind: WindVector): void {
    const pos = this.body.translation();
    const rot = this.body.rotation();
    const vel = this.body.linvel();
    const ang = this.body.angvel();

    this.tmpQuat.set(rot.x, rot.y, rot.z, rot.w);
    this.tmpInvQuat.copy(this.tmpQuat).invert();
    this.tmpVel.set(vel.x, vel.y, vel.z);
    this.tmpAngVel.set(ang.x, ang.y, ang.z);
    this.tmpLocalAng.copy(this.tmpAngVel).applyQuaternion(this.tmpInvQuat);

    this.body.resetForces(true);
    this.body.resetTorques(true);

    const hasPower = input.armed && this.batteryPct > 0.1;
    const voltageFactor = 0.78 + 0.22 * (this.batteryPct / 100);
    const throttle = hasPower ? Math.max(0, Math.min(1, input.throttle)) : 0;

    const groundY = getTerrainHeight(pos.x, pos.z);
    const agl = pos.y - groundY - 0.08;
    const onGroundIdle = agl < 0.12 && (!hasPower || throttle < 0.16);

    // 1. Thrust along drone's local +Y axis
    if (hasPower && throttle > 0) {
      const thrustN = this.spec.maxThrustN * throttle * voltageFactor;
      this.tmpUp.set(0, 1, 0).applyQuaternion(this.tmpQuat).multiplyScalar(thrustN);
      this.body.addForce({ x: this.tmpUp.x, y: this.tmpUp.y, z: this.tmpUp.z }, true);
    }

    // 2. Aerodynamic drag + dynamic wind vector (suppressed when resting idle on ground)
    if (!onGroundIdle) {
      this.tmpRelVel.set(vel.x - wind.x, vel.y - wind.y, vel.z - wind.z);
      const relSpeed = this.tmpRelVel.length();
      if (relSpeed > 0.0001) {
        const dragMag =
          this.spec.dragCoeff * 0.35 + this.spec.dragCoeff * relSpeed * 0.14;
        this.body.addForce(
          {
            x: -this.tmpRelVel.x * dragMag,
            y: -this.tmpRelVel.y * dragMag,
            z: -this.tmpRelVel.z * dragMag,
          },
          true
        );
      }
    }

    // 3. Critically-damped attitude / rate torque controller
    if (hasPower && !onGroundIdle) {
      const inertiaScale = Math.max(0.01, this.spec.massKg * 0.016);
      const resp = 0.6 + this.spec.responsiveness * 1.4;
      const stab = 0.5 + this.spec.stabilization;
      const maxTorque = 1.2 * Math.max(0.6, this.spec.massKg);

      const clampT = (v: number) => Math.max(-maxTorque, Math.min(maxTorque, v));

      let tauX = 0;
      let tauY = 0;
      let tauZ = 0;

      const targetYawRate = -input.yaw * (1.8 + this.spec.responsiveness * 2.2);
      tauY = clampT((targetYawRate - this.tmpLocalAng.y) * 3.2 * inertiaScale);

      if (input.flightMode === "stabilize") {
        this.tmpEuler.setFromQuaternion(this.tmpQuat, "YXZ");
        const maxTiltRad = this.spec.maxTiltDeg * DEG2RAD;
        const targetPitch = -input.pitch * maxTiltRad;
        const targetRoll = -input.roll * maxTiltRad;

        const kP = 11.0 * stab;
        const kD = 5.2 * stab;
        tauX = clampT(
          ((targetPitch - this.tmpEuler.x) * kP - this.tmpLocalAng.x * kD) *
            inertiaScale
        );
        tauZ = clampT(
          ((targetRoll - this.tmpEuler.z) * kP - this.tmpLocalAng.z * kD) *
            inertiaScale
        );
      } else {
        const maxRate = 3.0 * resp;
        const targetPitchRate = -input.pitch * maxRate;
        const targetRollRate = -input.roll * maxRate;
        tauX = clampT((targetPitchRate - this.tmpLocalAng.x) * 3.6 * inertiaScale);
        tauZ = clampT((targetRollRate - this.tmpLocalAng.z) * 3.6 * inertiaScale);
      }

      this.tmpTorque.set(tauX, tauY, tauZ).applyQuaternion(this.tmpQuat);
      this.body.addTorque(
        { x: this.tmpTorque.x, y: this.tmpTorque.y, z: this.tmpTorque.z },
        true
      );
    } else if (onGroundIdle) {
      // Dampen residual micro-bounce on the pad
      if (Math.hypot(vel.x, vel.y, vel.z) < 0.08) {
        this.body.setLinvel({ x: vel.x * 0.7, y: vel.y * 0.7, z: vel.z * 0.7 }, true);
      }
      if (Math.hypot(ang.x, ang.y, ang.z) < 0.25) {
        this.body.setAngvel({ x: ang.x * 0.6, y: ang.y * 0.6, z: ang.z * 0.6 }, true);
      }
    }

    // 4. Battery drain (4S LiPo model)
    const currentAmps = 1.2 + (hasPower ? 3.5 + throttle * throttle * 36 : 0);
    const usedMah = (currentAmps * 1000 * FIXED_DT) / 3600;
    this.batteryPct = Math.max(
      0,
      this.batteryPct - (usedMah / this.spec.batteryMah) * 100
    );

    this.world.step();
  }

  getPose(): DronePose {
    const alpha = Math.max(0, Math.min(1, this.accumulator / FIXED_DT));
    const v = this.body.linvel();
    return {
      position: this.tmpPos.copy(this.prevPos).lerp(this.currPos, alpha),
      quaternion: this.tmpQuat.copy(this.prevQuat).slerp(this.currQuat, alpha),
      linearVelocity: this.tmpVel.set(v.x, v.y, v.z),
    };
  }

  private buildTelemetry(input: ControlInput, wind: WindVector): TelemetryFrame {
    const t = this.body.translation();
    const r = this.body.rotation();
    const v = this.body.linvel();

    this.tmpQuat.set(r.x, r.y, r.z, r.w);
    this.tmpEuler.setFromQuaternion(this.tmpQuat, "YXZ");
    this.tmpFwd.set(0, 0, -1).applyQuaternion(this.tmpQuat);

    const heading =
      ((Math.atan2(this.tmpFwd.x, -this.tmpFwd.z) * RAD2DEG) + 360) % 360;
    const speedMs = Math.hypot(v.x, v.y, v.z);
    const voltageV = 13.6 + (this.batteryPct / 100) * 3.2;
    const groundY = getTerrainHeight(t.x, t.z);

    return {
      timestamp: performance.now(),
      altitudeM: Math.max(0, t.y - groundY - 0.08),
      speedKmh: speedMs * 3.6,
      verticalSpeedMs: v.y,
      headingDeg: heading,
      pitchDeg: this.tmpEuler.x * RAD2DEG,
      rollDeg: -this.tmpEuler.z * RAD2DEG,
      batteryPct: this.batteryPct,
      voltageV,
      windSpeedMs: Math.hypot(wind.x, wind.y, wind.z),
      armed: input.armed,
      flightMode: input.flightMode,
    };
  }

  dispose(): void {
    this.world.free();
  }
}
