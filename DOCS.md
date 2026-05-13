# Documentation: Spherical Game of Life

## Architecture Overview

The system is built using React, Three.js, and GLSL shaders for high-performance GPGPU simulation.

```mermaid
graph TD
    UI[React UI - Spaceship Console] -->|Controls| Engine[Simulation Engine]
    Engine -->|GPGPU| GPU[GPUComputationRenderer]
    GPU -->|Frag Shader| Simulation[Simulation Shader - GoL Rules]
    Simulation -->|State Texture| Display[Planet Visualization]
    Display -->|Three.js| Canvas[WebGL Canvas]
    Input[Mouse/Touch Input] -->|Raycaster| Brush[Brush Tool]
    Brush -->|Update Texture| Engine
```

## Spherical Topology: Cubed Sphere

To map a 2D grid to a sphere efficiently and without polar singularities, we use a **Cubed Sphere** approach.

1. The planet is logically a cube with 6 faces.
2. Each face is a $N \times N$ grid of cells.
3. Faces are mapped to the sphere surface using a normalized cube projection.
4. Adjacency logic handles wrapping across face edges.

### Face Adjacency Map

```mermaid
graph TD
    F0[Face 0: Front] --- F1[Face 1: Back]
    F0 --- F2[Face 2: Top]
    F0 --- F3[Face 3: Bottom]
    F0 --- F4[Face 4: Left]
    F0 --- F5[Face 5: Right]

    F1 --- F2
    F1 --- F3
    F1 --- F4
    F1 --- F5

    F2 --- F4
    F2 --- F5

    F3 --- F4
    F3 --- F5
```

## Simulation Rules

Standard Conway's Game of Life:
- **Survival**: 2 or 3 neighbors.
- **Birth**: Exactly 3 neighbors.
- **Aging**: Cells track their "age" in the texture.
- **Coloring**: Age is mapped to the `viridis_r` palette (Yellow for young, Blue for old).

## Performance Optimizations

- **GPGPU**: Entire simulation runs on the GPU.
- **Instanced Rendering / Shader-based**: Only one draw call for the entire planet.
- **Texture Packing**: 6 faces packed into a single texture or managed as a texture array.
