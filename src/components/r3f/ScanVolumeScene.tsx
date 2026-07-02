'use client';

import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { buildScanVolume } from '@/lib/scanVolumeGeometry';
import { vertexShader, fragmentShader } from './scanVolumeShader';
import {
  ACQUIRE_MS,
  BOOT_MS,
  DORMANT_POWER,
  InstrumentState,
  SHUTDOWN_MS,
  useInstrumentStore,
} from '@/lib/instrument-store';
import { useSceneStore } from '@/lib/scene-store';
import { prefersReducedMotion } from '@/lib/use-lenis';

function lowerBound(arr: Float32Array, value: number) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (arr[mid] < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function countInRange(sortedZ: Float32Array, lo: number, hi: number) {
  return lowerBound(sortedZ, hi) - lowerBound(sortedZ, lo);
}

// Thresholds within TRANSITION_IN's boot window, as fractions of BOOT_MS:
// sparse structure is already reconstructing from t=0, the focal scanner
// reacquires partway through, and the scanner only unlocks (starts reading
// scroll again) right at the end -- a staged sequence, not one animation
// easing every property at once.
const REACQUIRE_FOCAL_AT = 0.65;
const UNLOCK_SCANNER_AT = 0.85;

export default function ScanVolumeScene() {
  const groupRef = useRef<THREE.Group>(null!);
  const materialRef = useRef<THREE.ShaderMaterial>(null!);
  const { camera } = useThree();
  const reduced = useMemo(() => prefersReducedMotion(), []);

  const volume = useMemo(() => buildScanVolume(), []);
  const sortedZ = useMemo(() => {
    const arr = new Float32Array(volume.count);
    for (let i = 0; i < volume.count; i++) arr[i] = volume.positions[i * 3 + 2];
    arr.sort();
    return arr;
  }, [volume]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(volume.positions, 3));
    return geo;
  }, [volume]);

  const baseBandWidth = 1.6;
  const startZ = volume.halfLength + 5.5;
  // Camera position is now a direct, unsmoothed function of scroll depth
  // (see the TRACKING branch below) -- it actually reaches endZ at
  // progress===1, not just asymptotically approaches it. Placing endZ past
  // the volume's far face put every point behind the camera at full
  // scroll, an entirely black frame. Keeping it inside the volume leaves
  // points visible ahead of the camera the whole way through.
  const endZ = -volume.halfLength + 3;

  const uniforms = useMemo(
    () => ({
      uFocalZ: { value: startZ },
      uBandWidth: { value: baseBandWidth },
      uPixelRatio: { value: 1 },
      uPower: { value: 1 },
      uFocalEnabled: { value: 0 },
      uColorBase: { value: new THREE.Color('#8a8a8a') },
      uColorAccent: { value: new THREE.Color('#7fd8ce') },
      uFar: { value: volume.halfLength * 2.4 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [volume],
  );

  useEffect(() => {
    useSceneStore.getState().setSceneTelemetry({ totalPoints: volume.count });
  }, [volume.count]);

  // Returning from a dossier leaves the instrument DORMANT (the store
  // persists across the client-side navigation even though this scene
  // itself was unmounted). A fresh session starts at STANDBY instead, and
  // this intentionally does nothing in that case.
  useEffect(() => {
    useInstrumentStore.getState().resume();

    // TRANSITION_OUT -> DORMANT cannot be driven by the useFrame loop's
    // elapsed-time check the way every other auto-advance is: this scene
    // unmounts (we navigate to /research/[slug], a route that doesn't
    // render it) shortly after enterDossier() fires, so no frame ever
    // runs again to notice SHUTDOWN_MS has elapsed and the state would be
    // stuck at TRANSITION_OUT indefinitely. Finalizing on unmount instead
    // means the instrument finishes powering down exactly when we stop
    // observing it, which is also just a more honest model than a timer
    // ticking in a component that isn't there.
    return () => {
      if (useInstrumentStore.getState().state === InstrumentState.TRANSITION_OUT) {
        useInstrumentStore.getState().completeShutdown();
      }
    };
  }, []);

  const focalZ = useRef(startZ);
  const bandWidth = useRef(baseBandWidth);
  const rotation = useRef({ x: 0, y: 0, px: 0, py: 0 });
  const frameCount = useRef(0);

  /* eslint-disable react-hooks/immutability --
     useFrame's callback runs inside react-three-fiber's own render loop
     (a requestAnimationFrame tick), not React's render phase -- mutating
     `camera.position` and shader uniforms here is r3f's documented,
     sanctioned pattern (https://r3f.docs.pmnd.rs/api/hooks#useframe), not
     the render-phase mutation this React Compiler-oriented rule exists
     to catch. */
  useFrame((frameState, delta) => {
    const store = useInstrumentStore.getState();
    const elapsed = performance.now() - store.stateEnteredAt;

    // Time-driven auto-advances. This is the only place the state machine
    // ticks forward on its own -- no setTimeout/setInterval anywhere, just
    // elapsed time compared against the timestamp the store already holds.
    if (store.state === InstrumentState.ACQUIRING && elapsed > ACQUIRE_MS) {
      store.completeAcquire();
    } else if (store.state === InstrumentState.TRANSITION_OUT && elapsed > SHUTDOWN_MS) {
      store.completeShutdown();
    } else if (store.state === InstrumentState.TRANSITION_IN && elapsed > BOOT_MS) {
      store.completeBoot();
    }

    const state = useInstrumentStore.getState().state;
    const stateElapsed = performance.now() - useInstrumentStore.getState().stateEnteredAt;

    let power = 1;
    let focalEnabled = false;
    let scannerUnlocked = false;

    switch (state) {
      case InstrumentState.STANDBY:
        power = 1;
        focalEnabled = false;
        scannerUnlocked = false;
        camera.position.z = startZ;
        break;

      case InstrumentState.ACQUIRING:
      case InstrumentState.TRACKING:
        power = 1;
        focalEnabled = true;
        scannerUnlocked = true;
        break;

      case InstrumentState.TRANSITION_OUT: {
        const t = Math.min(1, stateElapsed / SHUTDOWN_MS);
        power = THREE.MathUtils.lerp(1, DORMANT_POWER, t);
        focalEnabled = false; // instant register flip, not a fade
        scannerUnlocked = false; // scanner freezes at its last position
        break;
      }

      case InstrumentState.DORMANT:
        power = DORMANT_POWER;
        focalEnabled = false;
        scannerUnlocked = false;
        break;

      case InstrumentState.TRANSITION_IN: {
        const t = Math.min(1, stateElapsed / BOOT_MS);
        power = THREE.MathUtils.lerp(DORMANT_POWER, 1, t);
        focalEnabled = t > REACQUIRE_FOCAL_AT;
        scannerUnlocked = t > UNLOCK_SCANNER_AT;
        break;
      }
    }

    // TRACKING's defining relationship: the camera *is* absolute scroll
    // depth (no smoothing), while the focal plane pursues it with inertia.
    // The gap between them -- not scroll itself -- is what drives focal
    // width, so a fast flick visibly makes the instrument "hunt" before it
    // resolves back to a precise, narrow band.
    if (scannerUnlocked) {
      const targetZ = THREE.MathUtils.lerp(startZ, endZ, store.scrollProgress);
      camera.position.z = targetZ;

      const pursuit = reduced ? 1 : Math.min(1, delta * 4.5);
      focalZ.current += (targetZ - focalZ.current) * pursuit;

      const lag = Math.abs(targetZ - focalZ.current);
      bandWidth.current = THREE.MathUtils.clamp(baseBandWidth + lag * 0.35, baseBandWidth, 3.2);

      const r = rotation.current;
      const targetPx = reduced ? 0 : frameState.pointer.x;
      const targetPy = reduced ? 0 : frameState.pointer.y;
      r.px += (targetPx - r.px) * Math.min(1, delta * 2);
      r.py += (targetPy - r.py) * Math.min(1, delta * 2);
      if (groupRef.current) {
        groupRef.current.rotation.y = r.px * 0.08;
        groupRef.current.rotation.x = -r.py * 0.05;
      }
    }
    // Frozen states (STANDBY's own idle rotation, TRANSITION_OUT, DORMANT):
    // deliberately do not touch focalZ, bandWidth, or rotation here --
    // "freeze scanner" / "no inertia" means literally leaving them alone.

    if (materialRef.current) {
      const u = materialRef.current.uniforms;
      u.uPower.value = power;
      u.uFocalEnabled.value = focalEnabled ? 1 : 0;
      u.uFocalZ.value = focalZ.current;
      u.uBandWidth.value = bandWidth.current;
      u.uPixelRatio.value = Math.min(1.5, typeof window !== 'undefined' ? window.devicePixelRatio : 1);
    }

    // Scene telemetry is itself part of "no background activity while
    // dormant": it only updates while the scanner is actually unlocked.
    if (scannerUnlocked) {
      frameCount.current += 1;
      if (frameCount.current % 6 === 0) {
        useSceneStore.getState().setSceneTelemetry({
          pointsInBand: countInRange(sortedZ, focalZ.current - bandWidth.current, focalZ.current + bandWidth.current),
          cameraZ: focalZ.current,
        });
      }
    }
  });
  /* eslint-enable react-hooks/immutability */

  return (
    <group ref={groupRef}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
}
