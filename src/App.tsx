import React, { useState, Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, PerspectiveCamera } from '@react-three/drei';
import Planet from './components/Planet';
import UI from './components/UI';

function App() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [simulationSpeed, setSimulationSpeed] = useState(1.0);
  const [palette, setPalette] = useState('viridis_r');
  const planetRef = useRef<any>(null);

  const handleReset = () => {
    if (planetRef.current) {
      planetRef.current.reset();
    }
  };

  return (
    <div className="w-full h-screen bg-[#05070a] relative overflow-hidden">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 0, 6]} />
        <OrbitControls
          enablePan={false}
          minDistance={3}
          maxDistance={10}
          autoRotate={isPlaying}
          autoRotateSpeed={0.5}
        />

        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <Suspense fallback={null}>
          <Planet
            ref={planetRef}
            simulationSpeed={simulationSpeed}
            palette={palette}
            isPlaying={isPlaying}
          />
        </Suspense>
      </Canvas>

      <UI
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying(!isPlaying)}
        onReset={handleReset}
        simulationSpeed={simulationSpeed}
        setSimulationSpeed={setSimulationSpeed}
        palette={palette}
        setPalette={setPalette}
      />

      {/* HUD overlay effects */}
      <div className="absolute inset-0 pointer-events-none border-[20px] border-cyan-500/5 mix-blend-overlay"></div>
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]"></div>
    </div>
  );
}

export default App;
