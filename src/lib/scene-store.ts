import { create } from 'zustand';

// Telemetry about the R3F scene itself — read by the Instrumentation
// section's data panels so those readouts are real numbers describing the
// render, not invented metrics.
interface SceneState {
  totalPoints: number;
  pointsInBand: number;
  cameraZ: number;
  setSceneTelemetry: (v: Partial<Omit<SceneState, 'setSceneTelemetry'>>) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  totalPoints: 0,
  pointsInBand: 0,
  cameraZ: 0,
  setSceneTelemetry: (v) => {
    const prev = get();
    const next = { ...prev, ...v };
    if (
      prev.totalPoints !== next.totalPoints ||
      Math.round(prev.pointsInBand) !== Math.round(next.pointsInBand) ||
      Math.round(prev.cameraZ * 100) !== Math.round(next.cameraZ * 100)
    ) {
      set(v);
    }
  },
}));
