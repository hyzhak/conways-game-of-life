/**
 * Cubed Sphere Utility
 *
 * Maps 6 faces of a cube to a sphere surface.
 * Face indices:
 * 0: +X (Right)
 * 1: -X (Left)
 * 2: +Y (Top)
 * 3: -Y (Bottom)
 * 4: +Z (Front)
 * 5: -Z (Back)
 */

export type Face = 0 | 1 | 2 | 3 | 4 | 5;

export interface CellCoord {
  face: Face;
  u: number; // 0 to 1
  v: number; // 0 to 1
}

export function faceUVToXYZ(face: number, u: number, v: number): [number, number, number] {
  const uc = 2 * u - 1;
  const vc = 2 * v - 1;
  switch (face) {
    case 0: return [1, vc, -uc]; // +X
    case 1: return [-1, vc, uc]; // -X
    case 2: return [uc, 1, -vc]; // +Y
    case 3: return [uc, -1, vc]; // -Y
    case 4: return [uc, vc, 1];  // +Z
    case 5: return [-uc, vc, -1]; // -Z
    default: return [0, 0, 0];
  }
}

export function xyzToFaceUV(x: number, y: number, z: number): CellCoord {
  const absX = Math.abs(x);
  const absY = Math.abs(y);
  const absZ = Math.abs(z);
  let face: Face = 0;
  let uc = 0;
  let vc = 0;

  if (absX >= absY && absX >= absZ) {
    if (x > 0) {
      face = 0; // +X
      uc = -z / absX;
      vc = y / absX;
    } else {
      face = 1; // -X
      uc = z / absX;
      vc = y / absX;
    }
  } else if (absY >= absX && absY >= absZ) {
    if (y > 0) {
      face = 2; // +Y
      uc = x / absY;
      vc = -z / absY;
    } else {
      face = 3; // -Y
      uc = x / absY;
      vc = z / absY;
    }
  } else {
    if (z > 0) {
      face = 4; // +Z
      uc = x / absZ;
      vc = y / absZ;
    } else {
      face = 5; // -Z
      uc = -x / absZ;
      vc = y / absZ;
    }
  }

  return {
    face,
    u: (uc + 1) / 2,
    v: (vc + 1) / 2,
  };
}

/**
 * Packs 6 faces into a single 2D texture.
 * Layout: 3 columns, 2 rows
 * [ F0 ] [ F1 ] [ F2 ]
 * [ F3 ] [ F4 ] [ F5 ]
 */
export function getTextureUV(face: Face, u: number, v: number): [number, number] {
  const col = face % 3;
  const row = Math.floor(face / 3);
  return [
    (col + u) / 3,
    (row + v) / 2
  ];
}

/**
 * Adjacency logic for GoL on a Cubed Sphere.
 * Since we are doing this on GPU, we might want to pre-calculate
 * a neighbor lookup texture if the math is too complex for the shader.
 *
 * However, we can also use the fact that it's a cube.
 */

export function getNeighborCoord(face: Face, u: number, v: number, du: number, dv: number, N: number): CellCoord {
  let nu = u + du / N;
  let nv = v + dv / N;

  if (nu >= 0 && nu < 1 && nv >= 0 && nv < 1) {
    return { face, u: nu, v: nv };
  }

  // If outside, convert to XYZ, move, and convert back
  const [x, y, z] = faceUVToXYZ(face, u, v);

  // To get a neighbor, we need to know the tangent vectors
  // This is slightly more complex. Let's use a simpler approach:
  // we know which face is where.

  // For GoL, we can just use the xyzToFaceUV with a small epsilon
  const [nx, ny, nz] = faceUVToXYZ(face, u + du / N, v + dv / N);
  return xyzToFaceUV(nx, ny, nz);
}
