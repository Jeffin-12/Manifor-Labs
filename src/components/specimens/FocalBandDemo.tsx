'use client';

import InteractiveFigure from '@/components/InteractiveFigure';
import FocalBandFigure, { FocalBandStaticFallback } from './FocalBandFigure';
import { focalBandDemoDescriptor } from '@/lib/specimens/registry';

// The MDX-embeddable unit: wires the descriptor, the static fallback, and
// the live figure together for one drop-in tag inside a paper's body.
export default function FocalBandDemo() {
  return (
    <InteractiveFigure
      descriptor={focalBandDemoDescriptor}
      staticFallback={<FocalBandStaticFallback />}
    >
      <FocalBandFigure specimenId={focalBandDemoDescriptor.id} />
    </InteractiveFigure>
  );
}
