'use client';

import { usePresentationSync } from '@/lib/use-presentation';
import InspectionShell from './InspectionShell';
import { resolveDescriptor } from '@/lib/specimens/registry';

// The one client boundary a page needs to host the inspection system:
// keeps inspection-store's presentation field synced to viewport width,
// and mounts the shell that renders whichever specimen is currently
// active. Pages that have no InteractiveFigure on them simply don't
// render this and pay nothing for it.
export default function InspectionRoot() {
  usePresentationSync();
  return <InspectionShell resolveDescriptor={resolveDescriptor} />;
}
