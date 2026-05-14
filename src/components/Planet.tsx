import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SimulationEngine } from '../engine/simulation';
import planetVert from '../shaders/planet.vert?raw';
import renderingFrag from '../shaders/rendering.frag?raw';

interface PlanetProps {
  resolution?: number;
  simulationSpeed?: number;
  palette?: string;
  isPlaying?: boolean;
}

const Planet = React.forwardRef<any, PlanetProps>(({
  resolution = 256,
  simulationSpeed = 1,
  palette = 'viridis_r',
  isPlaying = true
}, ref) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { gl } = useThree();

  const simulation = useMemo(() => new SimulationEngine(gl, resolution), [gl, resolution]);

  const palettes: Record<string, { young: THREE.Color, old: THREE.Color }> = {
    viridis_r: { young: new THREE.Color(0xffff33), old: new THREE.Color(0x224488) },
    magma: { young: new THREE.Color(0xfff79a), old: new THREE.Color(0x3b0f70) },
    plasma: { young: new THREE.Color(0xeff821), old: new THREE.Color(0x0d0887) },
  };

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        state: { value: null },
        colorYoung: { value: palettes.viridis_r.young },
        colorOld: { value: palettes.viridis_r.old },
      },
      vertexShader: planetVert,
      fragmentShader: renderingFrag,
    });
  }, []);

  useEffect(() => {
    if (material) {
      const p = palettes[palette] || palettes.viridis_r;
      material.uniforms.colorYoung.value.copy(p.young);
      material.uniforms.colorOld.value.copy(p.old);
    }
  }, [palette, material]);

  const lastUpdate = useRef(0);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const interval = 1.0 / (10 * simulationSpeed); // base 10fps * speed

    if (time - lastUpdate.current > interval) {
      simulation.update(!isPlaying);
      lastUpdate.current = time;
    }

    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.ShaderMaterial;
      mat.uniforms.state.value = simulation.getCurrentStateTexture();
    }
  });

  const handlePointerMove = (e: any) => {
    if (e.buttons === 1) { // Left click
      simulation.setBrush(e.point, 0.1);
    }
  };

  React.useImperativeHandle(ref, () => ({
    reset: () => simulation.reset()
  }));

  return (
    <mesh
      ref={meshRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerMove}
    >
      <sphereGeometry args={[2, 128, 128]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
});

export default Planet;
