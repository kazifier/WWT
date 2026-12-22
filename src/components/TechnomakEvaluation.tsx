"use client";

import { Card, Badge, Callout } from "@/components/ui";
import { useViewMode } from "@/components/view-mode";
import { useMoney } from "@/components/currency";
import {
  TPS,
  comparisonRows,
  complianceRows,
  findings,
  strengths,
  actions,
  excludedScope,
  type Verdict,
} from "@/lib/technomak";
import { optionEstimates } from "@/lib/calc/cost";
import { process as P } from "@/lib/calc/process";

const VERDICT: Record<Verdict, { label: string; tone: "green" | "amber" | "rust" | "teal" }> = {
  meets: { label: "Meets", tone: "green" },
  partial: { label: "Partial", tone: "amber" },
  clarify: { label: "Clarify", tone: "teal" },
  deviation: { label: "Deviation", tone: "rust" },
};

const SEVERITY_TONE: Record<string, "rust" | "amber" | "slate"> = {
  High: "rust",
  Medium: "amber",
  Low: "slate",
};

const PRIORITY_TONE: Record<string, "rust" | "amber" | "slate"> = {
  High: "rust",
  Medium: "amber",
  Low: "slate",
};

export default function TechnomakEvaluation() {
  const { isInternal } = useViewMode();
  const { money, usd } = useMoney();
  const est2 = optionEstimates.find((o) => o.id === "opt2")!;
  const high = findings.filter((f) => f.severity === "High").length;

  return (
    <section id="tps-evaluation" className="space-y-4">
      {/* ---------------------------------------------------------------- */}
      {/* header and verdict                                                */}
      {/* ---------------------------------------------------------------- */}
      <div>
        <h3 className="text-[12.5px] font-semibold text-mist-200">
          Specialist contractor proposal — evaluation against our Option 2
        </h3>
        <p className="mt-1 max-w-4xl text-[11px] leading-relaxed text-mist-400">
          Technical evaluation of the proposal received from {TPS.vendor} ({TPS.ref}, {TPS.date}, {TPS.pages}{" "}
          pages plus Annexures 1–6) against the RAMSIS Option 2 design — RO reuse with an evaporation pond. The
          TPS is technical only; no commercial proposal was received, so the comparison is technical and
          scope-based, with the price overlay kept to the internal view.
        </p>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="violet">{TPS.ref}</Badge>
          <Badge tone="slate">RFQ {TPS.rfq}</Badge>
          <Badge tone="amber">Offered: RFQ Option 2</Badge>
          <Badge tone="rust">Price not received</Badge>
          <Badge tone="rust">{high} high-severity findings</Badge>
        </div>
        <p className="mt-2 max-w-4xl text-[11.5px] leading-relaxed text-mist-300">
          <span className="font-semibold text-mist-200">Assessment: </span>
          a technically credible, well-documented supply-only offer that takes a genuinely different — and
          arguable — process route to our Option 2: submerged MBR replaces the conventional activated-sludge
          train, clarifiers, multimedia/GAC filters and ultrafiltration, and the RO runs at 75 % recovery instead
          of 70 %. That cuts the plot use and the concentrate flow, and the firm permeate guarantee closes our
          CL-005. It is not yet a like-for-like bid: the evaporation basis does not reproduce, the RO high
          pressure pump power is below its own hydraulic duty, the hazardous-area assumption contradicts HAC
          Note 17, and the scope is supply-only ex works. Close those four items before the price can be
          compared with a turnkey offer.
        </p>
      </Card>

      {!isInternal && (
        <Callout title="Commercial overlay" tone="teal">
          This evaluation is technical. The value of the scope the TPS excludes — civil, erection,
          commissioning, freight and part of the E&amp;I package — is shown in the internal view so the offer can
          be compared with our Option 2 on the same basis.
        </Callout>
      )}

      {/* ---------------------------------------------------------------- */}
      {/* apple-to-apple basis                                              */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">
          Apple-to-apple basis — common terms and normalised metrics
        </h4>
        <Card className="p-3.5">
          <p className="max-w-4xl text-[10.5px] leading-relaxed text-mist-400">
            The two offers are not on the same basis as received: different process route, different RO recovery,
            different annual hours and a supply-only scope. The table below fixes the common basis first, then
            restates the vendor figures on that basis so the comparison is like-for-like.
          </p>
          <div className="mt-2 grid gap-3 lg:grid-cols-2">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">Common basis</div>
              <ul className="mt-1.5 space-y-1 text-[10.5px] leading-relaxed text-mist-300">
                <li>Flow: 500 m³/h normal, 550 m³/h design (RFQ §4, §17); 50–110 % flexibility.</li>
                <li>Feed: RFQ §7 blend (SS 361, O&amp;G 540, TDS 4,040, Cl 1,560, SO₄ 813, COD 1,660, BOD₅ 466, NH₃ 46.6 mg/L).</li>
                <li>Product: permeate TDS &lt; 200 mg/L, oil &lt; 0.5 mg/L, turbidity &lt; 0.1 NTU (RFQ §9).</li>
                <li>Ambient −8…55 °C, black-bulb 85 °C (CL-001); design life 20 years min (BOD-0001 §7).</li>
                <li>Seismic on the more onerous basis (CL-002).</li>
                <li>Hazardous area: HAC drawing Notes 14/17 — Zone 0 for open basins and oily-water equipment.</li>
              </ul>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">Adjustments applied to the TPS</div>
              <ul className="mt-1.5 space-y-1 text-[10.5px] leading-relaxed text-mist-300">
                <li>Annual hours lifted from 8,410 to 8,760 h/y (pond volume +4.2 %).</li>
                <li>RO recovery restated at 70 %: concentrate rises from 137.2 to 164.6 m³/h at the same 548.7 m³/h feed.</li>
                <li>Pond evaporation restated on our 1,603 mm/yr basis (TPS claimed 1,732; its own formula gives 1,281).</li>
                <li>Sludge restated on the common “all removed oil counts as sludge” basis (TPS separates oily and biological lines).</li>
                <li>RO pump power restated at ~125 kW shaft per train (TPS shows 110 kW motor / 84.5 kW absorbed).</li>
                <li>Scope restated on the turnkey basis by adding the excluded lines (section on excluded scope).</li>
              </ul>
            </div>
          </div>
          <div className="mt-3 scroll-x">
            <table className="grid-table">
              <thead>
                <tr>
                  <th className="min-w-[170px]">Metric</th>
                  <th className="min-w-[150px]">TPS as offered</th>
                  <th className="min-w-[170px]">TPS normalised</th>
                  <th className="min-w-[150px]">Our Option 2</th>
                  <th className="min-w-[260px]">Note</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="text-mist-300">Annual hours</td>
                  <td className="text-mist-400">8,410 h/y</td>
                  <td className="text-mist-200">8,760 h/y</td>
                  <td className="text-mist-200">8,760 h/y</td>
                  <td className="text-[10.5px] text-mist-400">Pond volume scales with hours.</td>
                </tr>
                <tr>
                  <td className="text-mist-300">RO recovery</td>
                  <td className="text-mist-400">75 %</td>
                  <td className="text-mist-200">70 %</td>
                  <td className="text-mist-200">70 %</td>
                  <td className="text-[10.5px] text-mist-400">Concentrate 137.2 → 164.6 m³/h.</td>
                </tr>
                <tr>
                  <td className="text-mist-300">Pond area</td>
                  <td className="text-mist-400">60.6 / 69.0 ha</td>
                  <td className="text-mist-200">81.9–90.0 ha</td>
                                      <td className="text-mist-200">{P.evaporation.areaWithFreeboard_ha} ha</td>
                  <td className="text-[10.5px] text-mist-400">On the 1,281 mm/yr value their own formula gives; stated 1,732 mm/yr.</td>
                </tr>
                <tr>
                  <td className="text-mist-300">Sludge cake</td>
                  <td className="text-mist-400">28.8 t/d</td>
                  <td className="text-mist-200">not stated</td>
                  <td className="text-mist-200">52.9 t/d</td>
                  <td className="text-[10.5px] text-mist-400">TPS separates oily and biological lines; ours counts all removed oil as sludge.</td>
                </tr>
                <tr>
                  <td className="text-mist-300">RO pump power</td>
                  <td className="text-mist-400">84.5 kW absorbed/train</td>
                  <td className="text-mist-200">~125 kW shaft/train</td>
                  <td className="text-mist-200">in estimate</td>
                  <td className="text-[10.5px] text-mist-400">Hydraulic duty is 99.7 kW at 182.9 m³/h and 200 m.</td>
                </tr>
                <tr>
                  <td className="text-mist-300">Plant power</td>
                  <td className="text-mist-400">1,171.9 kW</td>
                  <td className="text-mist-200">≥ 1,292 kW</td>
                  <td className="text-mist-200">in estimate</td>
                  <td className="text-[10.5px] text-mist-400">Plus ~120 kW for the RO pumps.</td>
                </tr>
                <tr>
                  <td className="text-mist-300">Plot area</td>
                  <td className="text-mist-400">0.95 ha</td>
                  <td className="text-mist-200">0.95 ha</td>
                  <td className="text-mist-200">1.35 ha</td>
                  <td className="text-[10.5px] text-mist-400">TPS cites two U9 plots; ours is the plant layout.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* comparison table                                                  */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">
          Line by line: our Option 2 against TPS 9060-2026 Rev 0
        </h4>
        <Card className="overflow-hidden">
          <div className="scroll-x">
            <table className="grid-table">
              <thead>
                <tr>
                  <th className="min-w-[135px]">Aspect</th>
                  <th className="min-w-[260px]">Our Option 2 (dossier model)</th>
                  <th className="min-w-[300px]">Technomak TPS 9060-2026 Rev 0</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((r) => (
                  <tr key={r.aspect}>
                    <td className="align-top text-[10.5px] font-medium text-mist-300">{r.aspect}</td>
                    <td className="align-top text-[10.5px] leading-relaxed text-mist-300">{r.ours}</td>
                    <td className="align-top text-[10.5px] leading-relaxed text-mist-400">{r.theirs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <p className="text-[10px] leading-relaxed text-mist-400">
          Our figures are read from the process sheets P-01 to P-12 and the Option 2 estimate; the vendor figures
          are transcribed from the TPS text and Annexures 1, 4, 5 and 6. Where the TPS contradicts itself, both
          values are shown and the conflict is listed in the errors and loopholes section.
        </p>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* errors and loopholes (at a glance)                                */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">
          Errors and loopholes — at a glance
        </h4>
        <Card className="p-3.5">
          <p className="max-w-4xl text-[10.5px] leading-relaxed text-mist-400">
            A short list of the items that must be closed before the two offers can be compared on a like-for-like
            basis. Full text, references and required actions are in the section below.
          </p>
          <ul className="mt-2 space-y-1.5">
            {findings
              .filter((f) => f.severity === "High")
              .map((f) => (
                <li key={f.ref + f.title} className="flex gap-2 text-[10.5px] leading-relaxed text-mist-300">
                  <Badge tone={SEVERITY_TONE[f.severity]}>{f.severity}</Badge>
                  <span className="font-mono text-[9.5px] text-teal-300">{f.ref}</span>
                  <span>{f.title}</span>
                </li>
              ))}
          </ul>
          <p className="mt-2 text-[10px] leading-relaxed text-mist-400">
            Plus {findings.filter((f) => f.severity === "Medium").length} medium and{" "}
            {findings.filter((f) => f.severity === "Low").length} low severity items — see the detail below.
          </p>
        </Card>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* compliance                                                        */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">Compliance with the RFQ and our design basis</h4>
        <Card className="overflow-hidden">
          <div className="scroll-x">
            <table className="grid-table">
              <thead>
                <tr>
                  <th className="min-w-[190px]">Requirement</th>
                  <th className="min-w-[90px]">Clause</th>
                  <th className="min-w-[260px]">Position in the TPS</th>
                  <th className="min-w-[80px]">Verdict</th>
                  <th className="min-w-[240px]">Evaluation note</th>
                </tr>
              </thead>
              <tbody>
                {complianceRows.map((c) => (
                  <tr key={c.requirement}>
                    <td className="align-top text-[10.5px] text-mist-300">{c.requirement}</td>
                    <td className="align-top whitespace-nowrap font-mono text-[10px] text-mist-400">{c.clause}</td>
                    <td className="align-top text-[10.5px] leading-relaxed text-mist-400">{c.tps}</td>
                    <td className="align-top">
                      <Badge tone={VERDICT[c.verdict].tone}>{VERDICT[c.verdict].label}</Badge>
                    </td>
                    <td className="align-top text-[10.5px] leading-relaxed text-mist-400">{c.comment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <p className="text-[10px] leading-relaxed text-mist-400">
          Meets = complies as written. Partial = complies with conditions or missing terms. Clarify = a question
          to close before award. Deviation = conflicts with the RFQ or the project basis and needs a change,
          acceptance or price.
        </p>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* strengths                                                         */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">Points in the vendor&apos;s favour</h4>
        <Card className="p-3.5">
          <ul className="space-y-1.5">
            {strengths.map((s) => (
              <li key={s} className="flex gap-2 text-[11px] leading-relaxed text-mist-300">
                <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-emerald-400" />
                {s}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* findings detail                                                   */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">
          Errors and loopholes — detail
        </h4>
        <Card className="overflow-hidden">
          <div className="divide-y divide-line/70">
            {findings.map((f) => (
              <div key={f.title} className="px-4 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={SEVERITY_TONE[f.severity]}>{f.severity}</Badge>
                  <span className="font-mono text-[10px] text-teal-300">{f.ref}</span>
                  <span className="text-[11.5px] font-semibold text-mist-200">{f.title}</span>
                </div>
                <p className="mt-1 max-w-5xl text-[10.5px] leading-relaxed text-mist-400">{f.detail}</p>
              </div>
            ))}
          </div>
        </Card>
        <p className="text-[10px] leading-relaxed text-mist-400">
          Each finding is written so it can be sent to the vendor as a clarification or reissue request; the
          reference points to the TPS section, table or annexure line.
        </p>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* excluded scope and commercial overlay                             */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">
          Scope the TPS excludes — carried in our Option 2 estimate
        </h4>
        {isInternal ? (
          <Card className="p-3.5" data-commercial>
            <div className="scroll-x">
              <table className="grid-table">
                <thead>
                  <tr>
                    <th>Estimate line</th>
                    <th>What it covers</th>
                    <th className="text-right">Value in our Option 2 estimate</th>
                    <th>TPS position</th>
                  </tr>
                </thead>
                <tbody>
                  {excludedScope.lines.map((l) => (
                    <tr key={l.code}>
                      <td className="whitespace-nowrap font-mono text-[10px] text-teal-300">{l.code}</td>
                      <td className="min-w-[220px] text-[10.5px] text-mist-300">{l.label}</td>
                      <td className="num text-right text-[11px] text-mist-200">{usd(l.value)}</td>
                      <td className="min-w-[120px] text-[10.5px] text-mist-400">
                        {l.partial ? "Partly excluded" : "Excluded"}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-ink-900/40">
                    <td />
                    <td className="text-[10.5px] text-mist-300">Subtotal of fully excluded lines</td>
                    <td className="num text-right text-[11px] font-semibold text-teal-300">{usd(excludedScope.subtotal)}</td>
                    <td />
                  </tr>
                  <tr className="bg-ink-900/40">
                    <td />
                    <td className="text-[10.5px] text-mist-300">With the 12 % contingency carried in the estimate</td>
                    <td className="num text-right text-[11px] font-semibold text-teal-300">
                      {usd(excludedScope.withContingency)}
                    </td>
                    <td />
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 max-w-4xl text-[10px] leading-relaxed text-mist-400">
              This is the portion of our Option 2 estimate ({money(est2.total)} total) that sits in scope lines the
              TPS excludes: civil, erection, commissioning, freight, and — partly — the MCC/VFD/UPS/ICSS-DCS
              package. It is the amount to add to any supply-only price before the two offers can be compared. The
              equivalent activity scope is our estimate lines 4.0, 6.0, 6.1, 6.2 and 1.4; engineering (7.0) is in
              both. No vendor price exists yet, so no price comparison is made here.
            </p>
          </Card>
        ) : (
          <Card className="p-3.5">
            <p className="max-w-4xl text-[11px] leading-relaxed text-mist-400">
              The TPS is supply-only ex works. Civil works and RCC basins, interconnecting piping outside the
              skids, erection and commissioning, transport, third party inspection, the MCC/VFD/UPS and DCS,
              fire and gas detection, lighting, heat tracing, insulation and first-fill chemicals are excluded.
              The value carried for that scope in our own Option 2 estimate is shown in the internal view.
            </p>
          </Card>
        )}
      </div>

      {/* ---------------------------------------------------------------- */}
      {/* actions                                                           */}
      {/* ---------------------------------------------------------------- */}
      <div className="space-y-2">
        <h4 className="text-[12px] font-semibold text-mist-200">
          Actions to close before a like-for-like comparison
        </h4>
        <Card className="p-3.5">
          <ol className="space-y-1.5">
            {actions.map((a, i) => (
              <li key={a.item} className="flex gap-2 text-[11px] leading-relaxed text-mist-300">
                <span className="mt-[1px] w-5 shrink-0 font-mono text-[10px] text-mist-400">{String(i + 1).padStart(2, "0")}</span>
                <Badge tone={PRIORITY_TONE[a.priority]}>{a.priority}</Badge>
                <span>{a.item}</span>
              </li>
            ))}
          </ol>
        </Card>
        <p className="text-[10px] leading-relaxed text-mist-400">
          {TPS.vendor} · {TPS.ref} dated {TPS.date} · {TPS.revisionNote}. Evaluation recorded as engineering
          judgement for the bid decision, not as a contractual ranking.
        </p>
      </div>
    </section>
  );
}
