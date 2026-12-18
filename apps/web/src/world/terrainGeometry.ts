import {
  TERRAIN_SEGMENTS,
  TERRAIN_SIZE,
  getTerrainHeight,
} from "./worldData";

export interface TerrainMeshData {
  vertices: Float32Array;
  indices: Uint32Array;
  colors: Float32Array;
}

export function buildTerrainMeshData(): TerrainMeshData {
  const seg = TERRAIN_SEGMENTS;
  const count = (seg + 1) * (seg + 1);
  const vertices = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const indices = new Uint32Array(seg * seg * 6);

  const half = TERRAIN_SIZE / 2;
  const step = TERRAIN_SIZE / seg;

  let vi = 0;
  for (let iz = 0; iz <= seg; iz++) {
    const z = -half + iz * step;
    for (let ix = 0; ix <= seg; ix++) {
      const x = -half + ix * step;
      const y = getTerrainHeight(x, z);

      vertices[vi] = x;
      vertices[vi + 1] = y;
      vertices[vi + 2] = z;

      // Elevation-based muted aerospace terrain shading
      if (y < 0.25) {
        colors[vi] = 0.09;
        colors[vi + 1] = 0.12;
        colors[vi + 2] = 0.16;
      } else if (y < 14) {
        const t = y / 14;
        colors[vi] = 0.1 + t * 0.05;
        colors[vi + 1] = 0.16 + t * 0.06;
        colors[vi + 2] = 0.13 + t * 0.04;
      } else if (y < 32) {
        const t = (y - 14) / 18;
        colors[vi] = 0.15 + t * 0.1;
        colors[vi + 1] = 0.22 - t * 0.02;
        colors[vi + 2] = 0.17 + t * 0.08;
      } else {
        const t = Math.min(1, (y - 32) / 28);
        colors[vi] = 0.25 + t * 0.22;
        colors[vi + 1] = 0.24 + t * 0.25;
        colors[vi + 2] = 0.28 + t * 0.26;
      }

      vi += 3;
    }
  }

  let ii = 0;
  for (let iz = 0; iz < seg; iz++) {
    for (let ix = 0; ix < seg; ix++) {
      const a = iz * (seg + 1) + ix;
      const b = a + 1;
      const c = (iz + 1) * (seg + 1) + ix;
      const d = c + 1;

      indices[ii++] = a;
      indices[ii++] = c;
      indices[ii++] = b;

      indices[ii++] = b;
      indices[ii++] = c;
      indices[ii++] = d;
    }
  }

  return { vertices, indices, colors };
}
