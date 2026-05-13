import { describe, it, expect } from 'vitest';
import { faceUVToXYZ, xyzToFaceUV } from './cubeSphere';

describe('cubeSphere mapping', () => {
  it('should map face 4 (+Z) center to [0, 0, 1]', () => {
    const [x, y, z] = faceUVToXYZ(4, 0.5, 0.5);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(0);
    expect(z).toBeCloseTo(1);
  });

  it('should map [0, 0, 1] back to face 4 center', () => {
    const { face, u, v } = xyzToFaceUV(0, 0, 1);
    expect(face).toBe(4);
    expect(u).toBeCloseTo(0.5);
    expect(v).toBeCloseTo(0.5);
  });

  it('should be reversible for various points', () => {
    for (let f = 0; f < 6; f++) {
      const u = Math.random();
      const v = Math.random();
      const [x, y, z] = faceUVToXYZ(f, u, v);
      const result = xyzToFaceUV(x, y, z);
      expect(result.face).toBe(f);
      expect(result.u).toBeCloseTo(u);
      expect(result.v).toBeCloseTo(v);
    }
  });
});
