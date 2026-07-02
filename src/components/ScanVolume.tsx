'use client';

import { Canvas } from '@react-three/fiber';
import ScanVolumeScene from './r3f/ScanVolumeScene';

export default function ScanVolume() {
  return (
    <div
      id="scan-volume-layer"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <Canvas
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
        dpr={[1, 1.5]}
        camera={{ fov: 55, near: 0.1, far: 100, position: [0, 0, 15] }}
        onCreated={({ gl }) => gl.setClearColor('#000000', 1)}
      >
        <ScanVolumeScene />
      </Canvas>
    </div>
  );
}
