/**
 * Evaluation of the specialist contractor's Technical Proposal
 * TPS 9060-2026 Rev 0 (Technomak Process Systems, 17-Dec-2026, 47 pages + 6
 * annexures) against our Option 2 (RO reuse and evaporation pond, RFQ §9).
 *
 * The vendor's figures are transcribed from the received PDF. Our figures are
 * read from the process model, so the comparison stays live when the design
 * changes. Nothing here is a price: the TPS received is technical only.
 */
import { process as P } from "@/lib/calc/process";
import { optionEstimates } from "@/lib/calc/cost";
import { optionComparisons } from "@/lib/options";
import { plotArea_m2 } from "@/lib/plantLayout";

export const TPS = {
  vendor: "Technomak Process Systems FZC",
  ref: "TPS 9060-2026 Rev 0",
  date: "17 Dec 2026",
  pages: 47,
  rfq: "2024B047-MR-0022 Rev B",
  revisionNote: "Cover: Rev 00 · page headers: Rev. 01",
  scope: "Design, engineering, manufacture and supply — ex works (RFQ Option 2)",
} as const;

const our2 = optionComparisons.find((o) => o.id === "opt2")!;

const n1 = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");

export type Verdict = "meets" | "partial" | "clarify" | "deviation";

export interface ComparisonRow {
  aspect: string;
  ours: string;
  theirs: string;
}

export const comparisonRows: ComparisonRow[] = [
  {
    aspect: "Offered route",
    ours: "Option 2 — RO reuse and evaporation pond (RFQ §9). Permeate to the raw-water RO header; reject to a lined pond.",
    theirs: "Option 2 of the RFQ (TPS §7.1). Pond and its civil construction are outside the package battery limit and by the Contractor.",
  },
  {
    aspect: "Flow and operating basis",
    ours: "500 m³/h nominal; 550 m³/h design (RFQ §17, 110 %); 50–110 % flexibility; 8,760 h/y in the pond sheet.",
    theirs: "500 m³/h normal, 550 m³/h design hydraulic; biological loads at 500 m³/h + 5 % returns; 8,410 h/y; peak oxygen factor 1.25.",
  },
  {
    aspect: "Pre-treatment train",
    ours: `Neutralisation 2 × ${P.neutralisation.tankVolume} m³ (316L, U-stamp) with H₂S odour-control scrubber → API separator 2 × ${n1(P.oilRemoval.length_m)} × ${n1(P.oilRemoval.width_m)} × ${n1(P.oilRemoval.depth_m)} m → CPI (${P.oilRemoval.cpiPlates} plates each) → DAF 2 units, ${n0(P.oilRemoval.dafRecycle_m3h)} m³/h recycle → equalisation ${n0(P.equalisation.volume_m3)} m³ (${P.equalisation.hrt_h} h).`,
    theirs: "Neutralisation tank T-101 70 m³ (30 min, RCC by Contractor, HCl/NaOH, 2 pH analysers) → CPI 2 × 50 %, 209 m³/h each (60 µm droplet, 480 m² plates) → equalisation T-103 3,000 m³ (6 h, reduced from 8 h for plot) → DAF 2 × 50 %, 280 m³/h each (30 % recycle, PAC + polymer). No API separator, no odour-control scrubber.",
  },
  {
    aspect: "Biological treatment",
    ours: `Conventional activated sludge with nitrification and pre-denitrification credit: ${P.biological.tanks} × 3,000 m³ = ${n0(P.biological.volume_m3)} m³ (SRT ${P.biological.srt_d} d, MLSS ${n0(P.biological.mlss)} mg/L, HRT ${n1(P.biological.hrt_h)} h at 550 m³/h); fine-bubble diffusers; ${P.biological.blowers - 1} duty + 1 standby blowers; ${P.clarifier.units} × Ø ${n1(P.clarifier.diameter_m)} m clarifiers; RAS ${n0(P.clarifier.ras_m3h)} m³/h.`,
    theirs: "Submerged MBR: bioreactors T-202A/B 2 × 2,050 m³ (SRT 25 d, MLSS 9,000 mg/L, 2,546 diffusers, 3+1 process blowers 3,400 Nm³/h) + 4 membrane tanks MT-201A–D (4 × 200 m³, 28 modules × 1,800 m² = 50,400 m², 0.04 µm PVDF, 4W+1S permeate pumps) + 2 × 100 % rotary drum screens 1 mm. No anoxic zone (no total-N limit for Option 2, TQ-19); caustic 83 mg/L for alkalinity; H₃PO₄ 59 kg/d.",
  },
  {
    aspect: "Polishing before RO",
    ours: `${P.filtration.units} multimedia filters (Ø ${P.filtration.diameter_m} m, ${n1(P.filtration.rate_m_h)} m/h actual) + ${P.filtration.gacUnits} GAC adsorbers (2 × Ø 4.5 m, 3 m bed) + UF ${P.membrane.ufSkids} skids / ${P.membrane.ufModules} modules / ${n0(P.membrane.ufArea_m2)} m² at 55 LMH.`,
    theirs: "No multimedia filter, no GAC, no UF. MBR permeate (0.04 µm barrier, SDI < 3) is the RO feed; only 5 µm cartridge filters, 3 duty + 1 standby, 183 m³/h each.",
  },
  {
    aspect: "Reverse osmosis",
    ours: `${P.membrane.roRecovery * 100} % recovery; ${n0(P.membrane.roPermeate + P.membrane.roReject)} m³/h design feed → ${n0(P.membrane.roPermeate)} m³/h permeate + ${n0(P.membrane.roReject)} m³/h concentrate; ${P.membrane.roFeedPressure_bar} bar; ${P.membrane.roElements} elements in ${P.membrane.roRacks} racks; flux 18 LMH; concentrate TDS ${n0(P.membrane.concentrateTDS)} mg/L.`,
    theirs: "75 % recovery; 4 trains (3 duty + 1 standby), 182.9 m³/h feed and 137.2 m³/h permeate each at design (548.7 → 411.5 m³/h), normal 499 → 374.1 + 124.7 m³/h; 200 m head; 2-stage 24:12 array, 252 elements per train (1,008 total), flux 14.6 LMH; concentrate TDS ≈ 16,760 mg/L, CaSO₄ saturation ≈ 115 % with antiscalant; HCl (not H₂SO₄) for pH control.",
  },
  {
    aspect: "Product quality",
    ours: `TDS ${n0(P.membrane.permeateTDS)} · chloride ${n0(our2.chloride_mgL ?? 0)} · sulphate ${n0(our2.sulphate_mgL ?? 0)} mg/L (95 % ionic rejection).`,
    theirs: "TDS ≈ 155 · chloride ≈ 59 · sulphate ≈ 9.7 · NH₄ ≈ 0.24 · COD ≈ 25 mg/L; hardness < 10, conductivity < 50 mS/m, turbidity < 0.1 NTU, TSS < 1, BOD₅ < 2, oil < 0.5 mg/L (≈98 % salt rejection).",
  },
  {
    aspect: "Evaporation pond",
    ours: `Net evaporation ${P.evaporation.netEvap_m_yr} m/yr (2,300 mm pan × 0.70 − 7 mm rain); ${n0(P.evaporation.reject_m3h)} m³/h × 8,760 h = ${(P.evaporation.annual_m3 / 1e6).toFixed(2)} Mm³/yr → ${P.evaporation.area_ha} ha, ${P.evaporation.areaWithFreeboard_ha} ha with 20 % freeboard; 1.5 mm HDPE in the estimate.`,
    theirs: "1,732 mm/yr net evaporation stated (Table 6: “Pan × 0.70 × 0.80 − rain”); 124.7 m³/h × 8,410 h → 60.6 ha for annual balance, 69.0 ha design water surface (×1.10), 6 × 11.5 ha cells, ≈ 85 ha gross, 231,460 m³ seasonal storage (0.34 m), 17,576 t/y salt; double composite liner (2.0 mm HDPE / geonet leak detection / 1.5 mm HDPE / GCL / 300 mm subgrade).",
  },
  {
    aspect: "Electrical demand",
    ours: `${n0(our2.power_kW)} kW demand including ${n0(our2.incremental_kW)} kW for UF/RO (common train carries diversity 0.85).`,
    theirs: `1,171.9 kW consumed / 2,445.3 kW connected; 28,126 kWh/d; blowers ≈ 0.5 MW running (471 kW absorbed); 132 kW process-air motors, 90 kW scour-air motors.`,
  },
  {
    aspect: "Sludge and oil recovery",
    ours: `All removed oil and solids to sludge: ${n0(P.sludge.total_dry_kgd)} kg DS/d → ${n1(P.sludge.cake_t_d)} t/d cake at 25 % DS; 2 decanter centrifuges; thickener ${P.sludge.thickener_m3} m³.`,
    theirs: "Two separate lines: oily (CPI sludge + DAF float, ≈ 5,551 kg DS/d → 21.1 t/d cake at 25 % DS, two-phase decanters) and biological (MBR waste sludge 1,456 kg DS/d → 7.7 t/d at 18 % DS). Free oil recovered as slop oil ≈ 185 kg/h to T-102 → refinery slop system; polymer 6 and 8 kg/t DS; ≈ 28.8 t/d total cake.",
  },
  {
    aspect: "Footprint",
    ours: `Plot U9 = ${n0(plotArea_m2)} m² (${(plotArea_m2 / 10_000).toFixed(2)} ha) in our layout. The ${n0(our2.land_m2)} m² disposal land of Option 2 includes the pond.`,
    theirs: "Two U9 plots used: 83 × 78 m + 82.8 × 37 m = 9,538 m² (0.95 ha), stated against ≈ 3.8 ha for a conventional scheme.",
  },
  {
    aspect: "Hazardous area",
    ours: "HAC drawing Note 17/14: open basin areas and oily-water equipment Zone 0 (Cat. 1G, Ex ia); enclosed modules Zone 2 IIB T3 (Ex ec).",
    theirs: "All equipment on the load list and instrument schedule marked Zone 2; instrumentation Zone 1 IIB T3 minimum (preferred Ex d). HAC study and F&G studies excluded (items 18, 19, 31).",
  },
  {
    aspect: "Design life and ambient",
    ours: "20 years minimum (BOD-0001 §7); ambient −8…55 °C (CL-001); black-bulb 85 °C; seismic to the more onerous UBC basis (CL-002).",
    theirs: "25 years design life; ambient −8…55 °C; black-bulb 85 °C; wastewater 20–40 °C, design 35 °C (assumed); seismic deferred to the Company dossier.",
  },
  {
    aspect: "Execution and guarantee",
    ours: "EPCC basis: design, engineering, manufacture, supply, erection, commissioning, training, performance guarantee; guarantee 24 months from commissioning / 36 months from delivery; FCA vendor premises, export packing 6 months.",
    theirs: "Design, engineering, manufacture and supply, ex-works. Field erection, installation and commissioning excluded (item 37); site supervision and training optional at day rates (§16); TPI excluded (item 30); “mechanical and process performance guarantee” in scope, duration not stated.",
  },
  {
    aspect: "Price",
    ours: "Option 2 estimate in the internal estimate model (AACE Class 4, ±25 %).",
    theirs: "Not received — TPS 9060-2026 Rev 0 is a technical proposal with no commercial part.",
  },
];

export interface ComplianceRow {
  requirement: string;
  clause: string;
  tps: string;
  verdict: Verdict;
  comment: string;
}

export const complianceRows: ComplianceRow[] = [
  {
    requirement: "Capacity 500 m³/h and 50–110 % flexibility",
    clause: "RFQ §4, §17",
    tps: "500 normal / 550 design; hydraulic equipment sized for 550 plus recycles; biological load at 500 with 5 % returns and 1.25 peak oxygen factor.",
    verdict: "meets",
    comment: "Same design envelope as our Option 2; design flow to the membranes is 549 m³/h.",
  },
  {
    requirement: "Inlet characterisation and reuse quality (Option 2)",
    clause: "RFQ §7, §9",
    tps: "Table 1 reproduces the RFQ §7 blend (SS 361, O&G 540, TDS 4,040, Cl 1,560, SO₄ 813, COD 1,660, BOD₅ 466, NH₃ 46.6 mg/L). Guarantee table gives firm values for every parameter the RFQ marks VTA.",
    verdict: "meets",
    comment: "Stronger than the RFQ text: closes our CL-005 with a numeric permeate envelope (TDS < 200, COD < 50, oil < 0.5, turbidity < 0.1 NTU).",
  },
  {
    requirement: "Installed standby for rotating equipment",
    clause: "RFQ §11.1",
    tps: "Blowers 3W+1S, RO trains 3W+1S, screens 1W+1S, most pumps 1W+1S. Decanters listed 1W+0S in Annexure 1, while §7.16 states 1W+1S.",
    verdict: "clarify",
    comment: "Confirm the decanters and any other item outside the RFQ standby rule; status also depends on CL-007.",
  },
  {
    requirement: "Design ambient, black-bulb and minimum temperature",
    clause: "RFQ §2, BOD-0001 §6",
    tps: "Ambient −8 to 55 °C; black-bulb 85 °C; design ambient for Ex rating 55 °C.",
    verdict: "meets",
    comment: "Adopts the most onerous minimum temperature, which matches our CL-001 position.",
  },
  {
    requirement: "Seismic design basis",
    clause: "RFQ §2, BOD-0001 §6.3",
    tps: "“TPS shall be considered the coordinate system and site reference level provided in the Company’s design dossier”; no seismic parameters stated.",
    verdict: "clarify",
    comment: "No Zone/Z or UBC values in the TPS; confirm the TPS design adopts the more onerous basis of CL-002.",
  },
  {
    requirement: "Design life 20 years minimum",
    clause: "BOD-0001 §7",
    tps: "25 years for equipment except maintainable/replaceable components.",
    verdict: "meets",
    comment: "Exceeds the basis; no cost or weight impact stated, confirm it applies to lined CS parts.",
  },
  {
    requirement: "Hazardous area classification of open basins",
    clause: "HAC drawing B047-ABG-03-PR-LAY-0001 Rev 4, Notes 14 and 17",
    tps: "Every item on the load list marked Zone 2; field instrumentation Zone 1 IIB T3 minimum; HAC and F&G studies excluded.",
    verdict: "deviation",
    comment: "Directly conflicts with Notes 14/17 (Zone 0 for open basins and oily-water equipment). Motors, mixers, skimmers and instruments in basins must be Cat. 1G or MRC must accept the reclassification.",
  },
  {
    requirement: "EPCC execution: erection, commissioning, training, guarantee",
    clause: "RFQ execution basis",
    tps: "Supply-only: FAT, packing and ex-works delivery in scope; field erection, installation and commissioning excluded; supervision and training optional at day rates; TPI excluded.",
    verdict: "deviation",
    comment: "The TPS is not an EPCC offer. Add erection, commissioning, TPI, MCC/VFD/UPS/ICSS/DCS and site services before comparing it with a turnkey price.",
  },
  {
    requirement: "Standards and piping classes",
    clause: "BOD-0001, BOD-0002, PP-BOD-0001, PP-SPE-0002",
    tps: "API 610/675/676/682, ASME VIII Div. 1, ASME B31.3, IEC 60034 / 60079 / 60529; piping classes COHA, NPAB, NOAA.",
    verdict: "clarify",
    comment: "COHA and NPAB are not classes in the ABG Piping Material Specification register (COFA, COFB, CPFA, ROFA, NOAA, BOAA, NOAB, CRFC). Confirm the class names.",
  },
  {
    requirement: "Wastewater temperature basis",
    clause: "RFQ §2 / site data",
    tps: "Wastewater 20–40 °C, design 35 °C (assumed).",
    verdict: "clarify",
    comment: "The site data answer gives 15–35 °C with a 38 °C alarm. 40 °C at the MBR inlet would reduce nitrification margin or need trimming — confirm.",
  },
  {
    requirement: "Performance guarantee",
    clause: "RFQ execution basis",
    tps: "“Mechanical and process performance guarantee” in the scope list; permeate quality table given. Duration, test method and remedies not stated.",
    verdict: "partial",
    comment: "Ask for the guarantee period, the performance test basis and whether liquidated damages apply.",
  },
  {
    requirement: "Third party inspection and certification",
    clause: "RFQ / quality basis",
    tps: "“Third party inspection, certification authority approval” excluded (item 30).",
    verdict: "partial",
    comment: "Client-appointed TPI is acceptable if priced in the comparison; otherwise it is a gap.",
  },
];

export interface Finding {
  ref: string;
  severity: "High" | "Medium" | "Low";
  title: string;
  detail: string;
}

export const findings: Finding[] = [
  {
    ref: "TPS §7.17.1, Table 6",
    severity: "High",
    title: "Evaporation basis does not reproduce: 1,732 mm/yr is stated as ‘Pan × 0.70 × 0.80 − rain’",
    detail:
      "With the 2,300 mm/yr pan of the design basis the stated formula gives 2,300 × 0.70 × 0.80 − 7 = 1,281 mm/yr, not 1,732 mm/yr. The area scales with the inverse: at 1,281 mm/yr the 124.7 m³/h × 8,410 h effluent (1.05 Mm³/yr) needs 81.9 ha for the annual balance, 90.0 ha water surface at their 1.10 factor, and about 111 ha gross against the 60.6 / 69.0 / ≈ 85 ha stated. The 1,732 value is also higher than our 1,603 mm/yr, so applying a salinity reduction of 0.80 should have lowered it below ours, not raised it. Ask for the pan-evaporation dataset and the salinity factor derivation; the pond land may grow by about 30 %.",
  },
  {
    ref: "TPS §7.15.3, Annexure 4",
    severity: "High",
    title: "RO high-pressure pump power is below the hydraulic duty",
    detail:
      "Per duty train the duty is 182.9 m³/h at 200 m head. Hydraulic power alone is 99.7 kW per train; at a realistic pump efficiency the shaft power is about 125 kW. Annexure 1 shows a 110 kW motor and the load list shows 253.4 kW absorbed for three duty trains (84.5 kW each) — below the hydraulic power. Correct the motor rating and the load list: the plant consumes at least 120 kW more than 1,171.9 kW, and the 132/133 kW LV-MV boundary of CL-006 becomes relevant for the RO pumps.",
  },
  {
    ref: "TPS §7.8.3, §10; Annexure 4; §17 items 18, 19, 31",
    severity: "High",
    title: "Zone 2 assumed for every item, contrary to HAC Note 17 and Note 14",
    detail:
      "The project HAC drawing classifies open basin areas that contain refinery hydrocarbons as Zone 0, and oily-water system equipment and instruments as Zone 0 unless a risk-based reclassification is agreed with MRC. Notes 17 and 14 cover the neutralisation tank, equalisation tank, CPI/DAF and membrane tanks. The TPS marks every load-list item Zone 2, offers Zone 1 IIB T3 field instruments, and excludes the HAC study and F&G detection. Either the submerged mixers, skimmers, instruments and cables in basins are re-rated to Cat. 1G / Ex ia, or MRC accepts the reclassification in writing. This carries a cost and schedule impact.",
  },
  {
    ref: "TPS §15, §16, §17",
    severity: "Medium",
    title: "Supply-only scope cannot be compared with a turnkey price until the gaps are priced",
    detail:
      "Excluded from the TPS: all civil design and works and the RCC basins (they are in the equipment list but marked civil by Contractor); interconnecting piping between skids and outside battery limit; field erection, installation and commissioning including tests (item 37); site transport, unloading and storage (34); TPI and certification (30); MCC, VFD, UPS and emergency stops (10); UCP, ICSS/DCS, F&G (11, 12); hazardous area classification and F&G studies (18, 19, 31); lighting, lightning protection, heat tracing and insulation (26–29); HVAC and E-house (28); platforms, ladders, supports and stairs on RCC tanks (16, 23); firefighting and deluge (21, 31); first fill chemicals and consumables (22, 44); potable water, instrument air and power (35); sludge bins (41); neutralisation pit (42). Training and site supervision are optional at day rates. The scope is a supply contract, not the EPCC basis of the RFQ.",
  },
  {
    ref: "TPS §17 item 1 vs Annexure 1 item 37",
    severity: "Medium",
    title: "Permeate tank T-304 excluded from supply but listed in the equipment list",
    detail:
      "Item 37 of Annexure 1 lists T-304 RO permeate (product) tank, 225 m³ working, RCC by Contractor; exclusion 1 removes the permeate water tank “along with the associated structure, piping, valves, instruments and E&I bulk”. Confirm what the vendor supplies (internals, nozzles, level instrument, connections) and who supplies the rest.",
  },
  {
    ref: "TPS §7.12.2 vs Annexure 1 item 23",
    severity: "Medium",
    title: "Diffuser quantity differs: 2,546 in the text, 1,343 total in the equipment list",
    detail:
      "§7.12.2 states 2,546 × 9-inch EPDM discs; Annexure 1 item 23 states “1343 disc total @ 8 Nm³/h” for the two bioreactor grids. One of the two figures is wrong; the aeration air and blower duty are sized on the diffuser count, so this must be closed.",
  },
  {
    ref: "TPS §7.16 vs Annexure 1 items 48, 55; stream 23",
    severity: "Medium",
    title: "Decanter capacity and standby conflict with the equipment list and the stream table",
    detail:
      "§7.16.1 gives DC-401A/B as 1W + 1S at 6 m³/h; Annexure 1 gives 1W + 0S at 15 m³/h. §7.16.2 gives DC-402A/B as 1W + 1S at 7 m³/h; Annexure 1 gives 1W + 0S at 11 m³/h. Stream 23 shows 14.42 m³/h normal and 15.86 m³/h design to the oily decanter, which supports 15 m³/h and contradicts 6 m³/h. Confirm capacity and whether standby decanters are included.",
  },
  {
    ref: "TPS §7.12.2, §7.15.2, §7.16.1 vs Annexure 1",
    severity: "Medium",
    title: "Other figures to correct before reissue",
    detail:
      "Cartridge filters: 23 × 40-inch cartridges per housing (§7.15.2) against 35 in Annexure 1 item 33. Oily sludge tank T-401: 100 m³ in §7.16.1 against 130 m³ working in Annexure 1 item 45. RO CIP heater E-306: 55 kW in Annexure 1 item 42 against 50 kW in the load list (row 25). MBR net flux: 13.4 LMH all tanks and 17.0 LMH with one tank in cleaning is stated, but their own area (28 modules × 1,800 m² = 50,400 m²) gives 10.9 and 14.5 LMH at 549 m³/h; the stated numbers are conservative but not traceable. Cover says Rev 00 while every page header says Rev. 01; Annexure 6 stream 22 shows #REF! for concentrate TDS, chloride and sulphate (the narrative gives ≈16,760 and ≈6,347 mg/L).",
  },
  {
    ref: "TPS §7.2",
    severity: "Medium",
    title: "Wastewater temperature design basis is an assumption outside the site data",
    detail:
      "The TPS assumes wastewater 20–40 °C with design 35 °C. Our site-data answer gives 15–35 °C with a 38 °C alarm. The biological tank, membrane cassettes and RO feed temperature allowance need the confirmed maximum; a 40 °C stream at the MBR may need trimming or a derated design.",
  },
  {
    ref: "TPS §12",
    severity: "Low",
    title: "Piping classes COHA and NPAB are not in the ABG piping material specification",
    detail:
      "The TPS piping table uses COHA (waste water), NPAB (reverse osmosis water) and NOAA (instrument air). Our register for PP-SPE-0002 lists COFA, COFB, CPFA, ROFA, NOAA, BOAA, NOAB and CRFC. Confirm the correct class names and materials before the line list is fixed.",
  },
  {
    ref: "TPS §7.5",
    severity: "Low",
    title: "Plot area: 0.95 ha in the TPS against 1.35 ha in our layout",
    detail:
      "The TPS cites two U9 plots of 83 × 78 m and 82.8 × 37 m (9,538 m², 0.95 ha) and states that the conventional scheme needs about 3.8 ha. Our plant layout uses 13,500 m² (1.35 ha). Confirm the available footprint and the laydown and withdrawal space around the membrane tanks for cassette lifting and cleaning.",
  },
  {
    ref: "TPS §15, §7.16",
    severity: "Low",
    title: "Guarantee duration and liquidated damages are not stated",
    detail:
      "The scope list includes a mechanical and process performance guarantee, but the TPS gives no guarantee period, no performance test procedure and no remedy or liquidated-damages clause. Ask for these to be added in line with the RFQ basis.",
  },
];

export const strengths: string[] = [
  "Complete technical submission: per-unit design data, process description, equipment list (78 items, 5 sections), PFD-based mass balance, chemical list, electrical load list, utility list and a six-part annexure set — enough to review the design without asking for missing datasheets.",
  "The process selection is reasoned and addresses the plot constraint openly: MBR at 9,000 mg/L MLSS and 25 d SRT (bioreactor about 60 % smaller than a conventional basin), no separate UF, no GAC, no anoxic zone justified against TQ-19, RO at 75 % with CaSO₄ antiscalant and HCl for pH control instead of H₂SO₄.",
  "Firm permeate guarantee values for every parameter that the RFQ marks VTA (TDS < 200, TSS < 1, turbidity < 0.1 NTU, BOD₅ < 2, COD < 50, oil < 0.5 mg/L) — this closes our CL-005 with a number instead of a promise.",
  "Separate oily and biological sludge lines with two-phase decanters, and recovery of about 185 kg/h of free oil to the refinery slop system; cake production is about 28.8 t/d against 52.9 t/d in our conservative model, where all removed oil is counted as sludge.",
  "Conservative site basis adopted without prompting: ambient −8 to 55 °C, black-bulb 85 °C, 25-year design life (exceeds the 20-year minimum), and process air scouring and CIP sequences described at operating level.",
  "A 75 % RO recovery reduces the concentrate to 124.7 m³/h at normal flow against 165 m³/h in our 70 % case; on our net-evaporation basis that alone cuts the pond by about a quarter.",
];

export const actions: { priority: "High" | "Medium" | "Low"; item: string }[] = [
  { priority: "High", item: "Obtain the commercial proposal for the same scope, so the technical evaluation can be completed with a like-for-like price." },
  { priority: "High", item: "Ask Technomak to reissue Table 6 with the pan-evaporation dataset and the salinity factor: 1,732 mm/yr does not follow from the stated formula, and the pond area is at stake." },
  { priority: "High", item: "Ask for a corrected load list with the RO high-pressure pump at its real duty (≈125 kW shaft per train; ≥ 132 kW motor), including the LV/MV boundary." },
  { priority: "High", item: "Obtain the vendor's position on Hazardous Area Classification: either Zone 0 equipment for the basins and oily-water train, or written MRC acceptance of Zone 2 with the cost effect shown." },
  { priority: "Medium", item: "Price the excluded scope against our estimate lines: civil, erection, commissioning, freight, MCC/VFD/UPS/DCS, F&G, lighting, heat tracing, TPI, first fill, training." },
  { priority: "Medium", item: "Close T-304 scope, decanter capacity/standby, diffuser count, cartridge count and sludge tank volume in a single reissue list." },
  { priority: "Medium", item: "Confirm the wastewater temperature maximum (35 °C or 40 °C), the guarantee period and the performance test basis." },
  { priority: "Low", item: "Correct the piping class names, confirm the U9 plot area used by the vendor, and correct the cover/header revision and the Annexure 6 #REF! cells." },
];

/** Value of our Option 2 estimate that sits in the scope lines the TPS excludes. */
export const excludedScope = (() => {
  const e2 = optionEstimates.find((o) => o.id === "opt2")!;
  const line = (code: string) => e2.lines.find((l) => l.code === code)?.value ?? 0;
  const lines = [
    { code: "4.0", label: "Civil works — basins, foundations, buildings", value: line("4.0"), partial: false },
    { code: "6.0", label: "Erection, installation and hook-up", value: line("6.0"), partial: false },
    { code: "6.1", label: "Commissioning, start-up and 2-year spares", value: line("6.1"), partial: false },
    { code: "6.2", label: "Freight, insurance and inland transport", value: line("6.2"), partial: false },
    { code: "1.4", label: "Electrical, instrumentation and control (MCC/VFD/UPS/DCS partly excluded)", value: line("1.4"), partial: true },
  ];
  const subtotal = lines.filter((l) => !l.partial).reduce((a, l) => a + l.value, 0);
  const withContingency = subtotal * 1.12;
  return { lines, subtotal, withContingency };
})();
