"use client";

import { SectionTitle } from "@/components/ui";
import TechnomakEvaluation from "@/components/TechnomakEvaluation";

export default function TechnomakBody() {
  return (
    <div className="space-y-8">
      <SectionTitle eyebrow="Section 12" title="Specialist contractor proposal — apple-to-apple comparison">
        Technomak Process Systems TPS 9060-2026 Rev 0 (RFQ Option 2) evaluated against the RAMSIS Option 2 design.
        The comparison is normalised to a common basis, with the vendor&apos;s errors and loopholes listed below.
      </SectionTitle>
      <TechnomakEvaluation />
    </div>
  );
}
