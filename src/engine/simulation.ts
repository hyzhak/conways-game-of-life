import * as THREE from 'three';
import { GPUComputationRenderer, Variable } from 'three/examples/jsm/misc/GPUComputationRenderer.js';
import simulationShader from '../shaders/simulation.frag?raw';

export class SimulationEngine {
  private renderer: THREE.WebGLRenderer;
  private gpuCompute: GPUComputationRenderer;
  private stateVariable: Variable;
  private resolution: number;

  constructor(renderer: THREE.WebGLRenderer, resolution: number = 256) {
    this.renderer = renderer;
    this.resolution = resolution;

    // We have 6 faces, packed into 3x2 grid.
    // So the texture size is (3*res) x (2*res)
    this.gpuCompute = new GPUComputationRenderer(resolution * 3, resolution * 2, renderer);

    if (renderer.capabilities.isWebGL2 === false) {
        this.gpuCompute.setDataType(THREE.HalfFloatType);
    }

    const dtState = this.gpuCompute.createTexture();
    this.fillRandom(dtState);

    this.stateVariable = this.gpuCompute.addVariable('state', simulationShader, dtState);
    this.gpuCompute.setVariableDependencies(this.stateVariable, [this.stateVariable]);

    this.stateVariable.material.uniforms.resolution = { value: resolution };
    this.stateVariable.material.uniforms.brushPos = { value: new THREE.Vector3() };
    this.stateVariable.material.uniforms.brushRadius = { value: 0 };

    const error = this.gpuCompute.init();
    if (error !== null) {
      console.error('GPUComputationRenderer initialization error:', error);
    }
  }

  private fillRandom(texture: THREE.DataTexture) {
    const data = texture.image.data as Float32Array;
    if (!data) return;
    for (let i = 0; i < data.length; i += 4) {
      const isAlive = Math.random() > 0.8 ? 1.0 : 0.0;
      data[i] = isAlive;
      data[i + 1] = 0; // age
      data[i + 2] = 0;
      data[i + 3] = 1;
    }
  }

  public update(pause: boolean = false) {
    if (!pause) {
      this.gpuCompute.compute();
      // Reset brush after one compute cycle if needed, or keep it if drawing
      this.stateVariable.material.uniforms.brushRadius.value = 0;
    }
  }

  public setBrush(pos: THREE.Vector3, radius: number) {
    this.stateVariable.material.uniforms.brushPos.value.copy(pos);
    this.stateVariable.material.uniforms.brushRadius.value = radius;
    // We need to compute to apply the brush even if paused
    this.gpuCompute.compute();
  }

  public getCurrentStateTexture(): THREE.Texture {
    return this.gpuCompute.getCurrentRenderTarget(this.stateVariable).texture;
  }

  public reset() {
    const dtState = this.gpuCompute.createTexture();
    this.fillRandom(dtState);
    this.gpuCompute.renderTexture(dtState, this.gpuCompute.getCurrentRenderTarget(this.stateVariable));
    this.gpuCompute.renderTexture(dtState, this.gpuCompute.getAlternateRenderTarget(this.stateVariable));
  }
}
