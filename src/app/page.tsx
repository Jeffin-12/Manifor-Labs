import ScanVolume from '@/components/ScanVolume';
import GridOverlay from '@/components/GridOverlay';
import TelemetryHud from '@/components/TelemetryHud';
import Editorial from '@/components/sections/Editorial';
import Instrumentation from '@/components/sections/Instrumentation';
import Simulation from '@/components/sections/Simulation';
import Closing from '@/components/sections/Closing';

export default function Home() {
  return (
    <>
      <ScanVolume />
      <GridOverlay />
      <TelemetryHud />
      <main style={{ position: 'relative', zIndex: 2 }}>
        <Editorial />
        <Instrumentation />
        <Simulation />
        <Closing />
      </main>
    </>
  );
}
