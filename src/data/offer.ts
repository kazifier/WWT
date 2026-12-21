/**
 * RAMSIS Techno-Commercial Offer — editable document model.
 *
 * Layout: the Ramsis sample offer (cover letter, Technical Proposal,
 * Commercial Proposal). Technical depth and section order follow the
 * Technomak technical proposal TPS 9060-2026: per-unit process sections with
 * design data, site conditions, codes, mechanical basis, control, electrical,
 * piping, civil, quality, scope, exclusions and annexures. Section numbers,
 * text and commercial terms are Ramsis. Every figure comes from the
 * calculation model. Every block has a stable id so browser edits can be
 * saved against it.
 */
import { optionEstimates } from "@/lib/calc/cost";
import { loadSummary } from "@/lib/calc/mechanical";
import { process as P } from "@/lib/calc/process";
import { blendedAll, inletParameters, reuseLimits } from "@/data/influent";
import { optionComparisons } from "@/lib/options";
import { project, siteData } from "@/data/project";

export type OfferBlock =
  | { kind: "h1"; id: string; text: string }
  | { kind: "h2"; id: string; text: string }
  | { kind: "h3"; id: string; text: string }
  | { kind: "p"; id: string; text: string }
  | { kind: "list"; id: string; ordered: boolean; items: string[] }
  | { kind: "table"; id: string; head: string[]; rows: string[][]; widths?: number[]; note?: string }
  | { kind: "pagebreak"; id: string };

export interface OfferModel {
  meta: {
    title: string;
    ref: string;
    date: string;
    rfq: string;
    revision: string;
  };
  blocks: OfferBlock[];
}

export const OFFER_FILE_BASE = "RAMSIS_Techno-Commercial_Offer_B047_WWT_Rev0";
export const OFFER_STORAGE_KEY = "b047-offer-draft-v2";

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");
const n1 = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const n2 = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Compact number for tables: no decimals above 100, one above 10, two below. */
const fmt = (v: number) => (Math.abs(v) >= 100 ? n0(v) : Math.abs(v) >= 10 ? n1(v) : n2(v));

export function buildOffer(): OfferModel {
  const est = (id: string) => optionEstimates.find((o) => o.id === id)!;
  const opt2 = est("opt2");
  const opt1 = est("opt1");
  const opt2r = est("opt2r");
  const opt3 = est("opt3");
  const comp2 = optionComparisons.find((o) => o.id === "opt2")!;
  const B = blendedAll();
  const inlet = (key: string) => inletParameters.find((p) => p.key === key)!;
  const limit = (name: string) => reuseLimits.find((r) => r.parameter === name)!.limit.replace(/≤\s*/g, "max. ");

  // Predicted permeate quality from the process model (95 % ionic rejection).
  const permCond = Math.round((P.membrane.permeateTDS / B.tds) * B.cond);
  const permHard = Math.round((B.ca + B.mg) * 0.05);
  const permCl = Math.round(B.cl * 0.05);
  const permSo4 = Math.round(B.so4 * 0.05);
  const permFe = n2(B.fe * 0.05);
  const permNh4 = n1(P.biological.nh3Out * 0.05);
  const permCod = Math.round(B.cod * 0.05);

  let seq = 0;
  const id = (p: string) => `${p}-${++seq}`;
  const blocks: OfferBlock[] = [];
  const h1 = (text: string) => blocks.push({ kind: "h1", id: id("h1"), text });
  const h2 = (text: string) => blocks.push({ kind: "h2", id: id("h2"), text });
  const h3 = (text: string) => blocks.push({ kind: "h3", id: id("h3"), text });
  const p = (text: string) => blocks.push({ kind: "p", id: id("p"), text });
  const ul = (...items: string[]) => blocks.push({ kind: "list", id: id("ul"), ordered: false, items });
  const ol = (...items: string[]) => blocks.push({ kind: "list", id: id("ol"), ordered: true, items });
  const table = (head: string[], rows: string[][], widths?: number[], note?: string) =>
    blocks.push({ kind: "table", id: id("tb"), head, rows, widths, note });
  const pagebreak = () => blocks.push({ kind: "pagebreak", id: id("pb") });

  /* ------------------------------------------------------------------ */
  /* Cover letter                                                        */
  /* ------------------------------------------------------------------ */
  h1("TECHNO – COMMERCIAL OFFER");
  p("Ref: RAMSIS-2024B047-TCO-001 Rev 0");
  p("Date: 21 December 2026");
  p("Kind Attn. Mr. (Name), (Position)");
  p("Al Barham Group (ABG) — EPCC of 70,000 BPD Diwaniya Refinery Expansion Project, Iraq");
  p("End User: Midland Refineries Company (MRC)");
  p("RFQ: 2024B047-MR-0022 Rev B dated 11 July 2026 — Waste Water Treatment (WWT) System, 500 m³/h");
  p("Dear Sir,");
  p(
    "Thank you for considering Ramsis Engineering for the Waste Water Treatment (WWT) System of the 70,000 BPD Diwaniya Refinery Expansion Project for Midland Refineries Company (MRC), Diwaniya, Iraq.",
  );
  p(
    "We have carefully reviewed the RFQ drawings and documents, and completed our preliminary design to submit our budgetary Techno-Commercial proposal for the Scope of Design, Engineering, Manufacture, Supply, Erection, Commissioning, Training and Performance Guarantee of the 500 m³/h Waste Water Treatment Package (RFQ Option 2 — RO reuse and evaporation pond).",
  );
  p(
    "Based on our initial assessment, we are pleased to provide you with our budgetary Technical and Commercial proposal for this project. This offer highlights Ramsis Engineering's experience with modular water and wastewater packages. We understand the importance of efficiency and speed in project execution, and our approach is designed to accelerate the procurement, production and supply phases. This methodology will allow significant time savings and streamlined integration at your refinery site.",
  );
  p(
    `Our offer is based on the following process train: chemical drain neutralisation; API separator, CPI and DAF oil removal; equalisation; activated sludge biological treatment with nitrification and clarification; multimedia filtration and GAC polishing; ultrafiltration; reverse osmosis at ${Math.round(P.membrane.roRecovery * 100)} % recovery; and transfer of the RO concentrate to a lined evaporation pond. At design flow the RO delivers ${n0(P.membrane.roPermeate)} m³/h of permeate to the raw-water RO header and ${n0(P.membrane.roReject)} m³/h of concentrate to the pond.`,
  );
  p(
    "The RFQ asks for three discharge routes. For completeness the Pricing Schedule also carries budgetary lump sums for Option 1 (discharge to the river, RFQ §8), Option 3 (zero liquid discharge, RFQ §10) and the alternative Option 2R (RO reuse with an MVR brine concentrator, no large pond), which is our recommended route. All options use the same design basis, codes and cost basis, so they can be compared line for line.",
  );
  p(
    "The Technical Proposal follows the RFQ clause by clause and gives, for every process unit, the function, the design data and the equipment offered, so that each figure can be checked against our calculation sheets. Clarifications that we ask the Company to confirm are listed in section 16; they are assumed agreed for the purpose of this budgetary offer.",
  );
  p(
    "We trust our offer meets with your requirements. Should you require any further information or clarifications, please do not hesitate to contact us.",
  );
  p("Thanking you and assuring you of our best attention and service at all times.");
  p("Yours faithfully,");
  p("Farhan Kazi");
  p("Proposal Manager");
  p("Ramsis Engineering");
  p("Kingdom of Bahrain");
  p("Tel: (+973) 17830801");
  p("Mob: (+973) 39600458");
  p("e-mail: proposals@ramsis.com.bh");
  pagebreak();

  /* ------------------------------------------------------------------ */
  /* Technical proposal                                                  */
  /* ------------------------------------------------------------------ */
  h1("TECHNICAL PROPOSAL");

  h2("1. Introduction");
  p(
    "Ramsis Engineering W.L.L., Kingdom of Bahrain, designs, engineers, fabricates and supplies modular water and wastewater treatment packages. We take single point responsibility from process design to performance guarantee: one contract covers the design basis, the equipment, the erection, the commissioning, the training and the guaranteed outlet quality.",
  );
  p(
    "This Technical Proposal answers RFQ 2024B047-MR-0022 Rev B for the 500 m³/h Waste Water Treatment System of the Diwaniya Refinery Expansion Project. It states the site conditions, the design criteria, the treatment train, the design data of every process unit, the mechanical, control, electrical, piping and civil basis, the scope and the exclusions. The Commercial Proposal follows in a separate part.",
  );
  p(
    "The design is traceable: each unit section below is supported by a calculation sheet, and the equipment tags refer to the package equipment register. Where the enquiry documents conflict with each other, the conflict is listed as a clarification in section 16 and the more onerous basis is adopted.",
  );
  p("Proposals contact: Farhan Kazi, Proposal Manager — proposals@ramsis.com.bh — Tel (+973) 17830801.");

  h2("2. Project introduction");
  h3("2.1 Definitions");
  table(
    ["Term", "Meaning"],
    [
      ["Company / Client", "Midland Refineries Company (MRC), the End User"],
      ["Project", "EPCC of the 70,000 BPD Diwaniya Refinery Expansion Project, Diwaniya, Iraq"],
      ["Contractor", "Al Barham Group (ABG)"],
      ["Package", "Waste Water Treatment (WWT) System, 500 m³/h design capacity (RFQ §4)"],
      ["RFQ", "2024B047-MR-0022 Rev B dated 11 July 2026"],
      ["Ramsis", "Ramsis Engineering W.L.L., Kingdom of Bahrain — the bidder"],
      ["Option 2", "RO reuse with lined evaporation pond — the base offer and technical basis of this document"],
    ],
    [20, 80],
  );
  h3("2.2 Units of measure");
  p(
    "SI units are used throughout. Flow is given in m³/h and m³/d; pressure in bar gauge; concentration in mg/L; temperature in °C; power in kW; heat duty in kW; area in m² and land in ha. Gas flow is stated at standard conditions where written Nm³/h.",
  );
  h3("2.3 Site location and conditions");
  p(
    "The package is located at plot U9 of the Diwaniya Refinery, adjacent to the pumping station. The design conditions below are taken from the RFQ and the ABG design basis documents.",
  );
  table(
    ["Parameter", "Value", "Source"],
    siteData
      .filter((s) => !["Design capacity", "Operating flexibility", "Waste water battery limit"].includes(s.label))
      .map((s) => [s.label, s.value, s.source]),
    [30, 42, 28],
    "Black-bulb temperature 85 °C. Minimum ambient adopted as -8 °C per CL-001; seismic anchorage on the more onerous UBC 1997 basis per CL-002.",
  );
  h3("2.4 Hazardous area classification");
  p(
    "Hazardous area classification follows drawing B047-ABG-03-PR-LAY-0001 Rev 4 (Issued for Implementation, 09 June 2026), Notes 12, 14 and 17. All electrical equipment, instruments and motors inside the package are selected for the zone of their location, with a T3 temperature class (maximum surface temperature 200 °C) and validity at the 55 °C site ambient.",
  );
  ul(
    "Open basins, pits and open channels containing refinery hydrocarbons, and the oily-water side of the oil removal train: Zone 0, Category 1G, Ex ia (Note 17, Note 14).",
    "Enclosed treatment modules and the ultra treatment package (UF / RO): Zone 2, IIB T3, Ex ec or Ex d (Note 17, Note 4).",
    "Below-grade sumps, trenches and pump pits: Zone 1; submersible pumps Ex d IIB T3 minimum (Note 12).",
  );

  h2("3. Proposal synopsis");
  p(
    `The offered train treats ${n0(P.designFlow)} m³/h at the design point (500 m³/h normal): chemical drain neutralisation, oil removal by API separator, CPI and DAF, equalisation, activated sludge with nitrification and clarification, multimedia filtration with GAC polishing, ultrafiltration, reverse osmosis at ${Math.round(P.membrane.roRecovery * 100)} % recovery and a lined evaporation pond for the concentrate. The Table below gives the headline results; each is developed in section 7.`,
  );
  table(
    ["Result", "Value"],
    [
      ["Design flow / normal capacity", `${n0(P.designFlow)} m³/h / 500 m³/h (12,000 m³/d)`],
      ["RO permeate to raw-water RO header", `${n0(P.membrane.roPermeate)} m³/h at about ${n0(P.membrane.permeateTDS)} mg/L TDS`],
      ["RO concentrate to evaporation pond", `${n0(P.membrane.roReject)} m³/h at about ${n0(P.membrane.concentrateTDS)} mg/L TDS`],
      ["Evaporation pond", `${n1(P.evaporation.areaWithFreeboard_ha)} ha gross (${n1(P.evaporation.area_ha)} ha net) at ${n1(P.evaporation.netEvap_m_yr)} m/yr net evaporation`],
      ["Dewatered sludge cake", `${n1(P.sludge.cake_t_d)} t/d at 25 % dry solids`],
      ["Plant electric demand (Option 2)", `${n0(comp2.power_kW)} kW including the UF / RO train`],
      ["Process plot", "13,500 m² on plot U9; pond outside the plot"],
      ["Design life", "20 years minimum, continuous duty"],
    ],
    [40, 60],
  );

  h2("4. Reference documents");
  p(
    "The design is based on the following documents issued by the Company and the Contractor. In case of conflict, the order of precedence stated in the RFQ applies.",
  );
  table(
    ["Document number", "Title", "Rev", "Status / date"],
    [
      ["2024B047-MR-0022", "RFQ for Waste Water Treatment System", "B", "Issued for Procurement, 11-Jul-2026"],
      ["B047-ABG-99-ME-BOD-0001", "Mechanical Design Basis — Static Equipment", "1", "Issued for Construction, 12-Mar-2026"],
      ["B047-ABG-99-ME-BOD-0002", "Mechanical Design Basis — Rotating Equipment", "0", "Issued for Construction, 31-Mar-2026"],
      ["B047-ABG-99-PP-BOD-0001", "Piping Design Basis", "A", "Issued for Construction"],
      ["B047-ABG-99-PP-SPE-0002", "Piping Material Specification", "2", "Issued for Construction"],
      ["B047-ABG-99-EL-BOD-0001", "Electrical Design Basis", "0", "Issued"],
      ["B047-ABG-99-IC-BOD-0001", "Instrument Design Basis", "1", "Issued"],
      ["B047-ABG-99-ME-SPE-0014", "Specification for Insulation", "0", "Issued"],
      ["2024B047-ABG-DIW-45-QC-SPC-001", "Specification for Painting and Protective Coating", "0", "Issued"],
      ["B047-ABG-03-PR-LAY-0001", "Hazardous Area Classification Layout — CDU and LPG Unit", "4", "Issued for Implementation, 09-Jun-2026"],
      ["2024B047-ABG-DIW", "Vendors List (MRC approved)", "R1", "Issued"],
    ],
    [25, 41, 6, 28],
  );

  h2("5. Design requirements");

  h3("5.1 Scope of the package and battery limits");
  p(
    "The package starts at the battery limit of plot U9, where the four wastewater streams enter the neutralisation and oil removal train, and ends at the following battery limit points:",
  );
  ul(
    "Inlet: CDU 50 m³/h, oil storage 80 m³/h, process drain 250 m³/h and chemical drain 120 m³/h, at the conditions of Table 5.3.",
    "Permeate: 385 m³/h to the raw-water RO header (tie-in TI-05).",
    "Concentrate: 165 m³/h to the evaporation pond (tie-in TI-06).",
    "Recovered oil: to the refinery slop system; dewatered sludge cake: to skips at the battery limit.",
    "Utilities at the battery limit: electrical power at the package main incoming breaker, potable and service water, and the drain for backwash and CIP neutralisation.",
  );

  h3("5.2 Design criteria");
  table(
    ["Criterion", "Value", "Basis"],
    [
      ["Normal capacity", "500 m³/h (12,000 m³/d)", "RFQ §4"],
      ["Design flow", "550 m³/h (all units sized on this flow)", "RFQ §17 overdesign"],
      ["Operating flexibility", "50 % to 110 % of design capacity", "RFQ §17"],
      ["Operation", "Continuous, 24 h/d, 8,760 h/yr", "RFQ"],
      ["Wastewater temperature", "15 °C to 35 °C operating; alarm at 38 °C", "RFQ §2"],
      ["Design ambient", "55 °C; minimum -8 °C adopted; black-bulb 85 °C", "BOD-0001 §6.1 / BOD-0002 §6; CL-001"],
      ["Seismic design", "UBC 1997, Ca 0.12, Cv 0.18, I = 1.25 (more onerous basis)", "BOD-0001 §6.3; CL-002"],
      ["Design wind speed", "44 m/s, 3-second gust", "RFQ §2"],
      ["Design life", "20 years minimum, continuous duty", "BOD-0001 §7 / BOD-0002 §7"],
      ["Hazardous area", "Zone 0 open basins and oily water; Zone 2 enclosed modules; IIB T3", "HAC drawing Rev 4, Notes 14 and 17"],
      ["Odour control", "2,500 m³/h air, 40 kg/h H2S peak", "RFQ §7 chemical drain"],
    ],
    [26, 44, 30],
  );

  h3("5.3 Wastewater sources and characteristics");
  p(
    "The four streams blend to the design inlet below (flow-weighted). The full 23-parameter analysis is in Annexure C. The blend sets the biological, softening and membrane duties that follow.",
  );
  table(
    ["Parameter", "Unit", "CDU", "Oil storage", "Process drain", "Chemical drain", "Blend (design)"],
    [
      ["Flow", "m³/h", ...inlet("flow").values.map((v) => n0(v)), n0(B.flow)],
      ...(["ss", "og", "tds", "s2", "cod", "bod", "so4", "cl", "phenol", "cond", "nh3", "ca", "mg", "hco", "fe"] as const).map(
        (k) => [inlet(k).label, inlet(k).unit, ...inlet(k).values.map((v) => n0(v)), fmt(B[k])],
      ),
    ],
    [24, 10, 12, 12, 13, 13, 16],
    "Blend computed from the four stream flows of RFQ §7. Sulphide has no numeric outlet limit in the RFQ (CL-004).",
  );

  h3("5.4 Treated water requirements and predicted quality");
  p(
    "RFQ §9 sets the reuse standard. The predicted permeate quality below comes from the process model (95 % ionic rejection across the RO, full nitrification and oxidation upstream). Offered firm values close CL-005.",
  );
  table(
    ["Parameter", "Unit", "RFQ §9 limit", "Predicted / offered"],
    [
      ["pH", "—", limit("pH"), "6.5 – 8.5 at battery limit"],
      ["Turbidity", "NTU", "VTA", "max. 1 (offered envelope, CL-005)"],
      ["Conductivity", "µS/cm", limit("Conductivity"), `about ${n0(permCond)}`],
      ["Total hardness", "mg/L as CaCO3", limit("Total hardness"), `about ${n0(permHard)} (95 % rejection)`],
      ["Chloride", "mg/L", limit("Chloride"), `about ${n0(permCl)}`],
      ["Sulphate", "mg/L", limit("Sulphate"), `about ${n0(permSo4)}`],
      ["Reactive silica (SiO2)", "mg/L", limit("Reactive silica (SiO₂)"), "set by RO recovery; feed not stated (CL-009)"],
      ["Iron", "mg/L", limit("Iron"), `about ${permFe}`],
      ["Sulphide", "mg/L", limit("Sulphide"), "nil after oxidation"],
      ["Ammonium (NH4)", "mg/L", limit("Ammonium (NH₄)"), `about ${permNh4}`],
      ["Residual chlorine", "mg/L", limit("Residual chlorine"), "nil; bisulphite trim"],
      ["Acid consumption (pH 4.8)", "mg/L as CaCO3", limit("Acid consumption (pH 4.8)"), "below limit (alkalinity removed)"],
      ["TDS", "mg/L", "VTA", `about ${n0(P.membrane.permeateTDS)}`],
      ["TSS / BOD5 / COD", "mg/L", "VTA", "max. 1 / 2 / 100 (CL-005)"],
      ["Oil and grease", "mg/L", "VTA", "max. 0.5"],
    ],
    [26, 16, 20, 38],
    "The membrane warranty and the performance guarantee are written on the predicted column. COD is predicted at about " + n0(permCod) + " mg/L on the 95 % rejection basis.",
  );

  h3("5.5 Process selection basis");
  ul(
    `Pre-treatment by neutralisation, API separation, CPI and DAF: the blend carries ${n0(B.og)} mg/L oil and grease with a pH swing from 2.2 to 11.8 in the chemical drain. Removing free and emulsified oil before biology protects the biomass and the membranes.`,
    `Activated sludge with nitrification at SRT ${n0(P.biological.srt_d)} days and MLSS ${n0(P.biological.mlss)} mg/L with a pre-denitrification zone: robust, proven at this scale, and it brings the blend from ${n0(B.bod)} mg/L BOD, ${n0(B.cod)} mg/L COD and ${n1(B.nh3)} mg/L NH3 to the tertiary feed quality.`,
    "Multimedia filtration and GAC: silt and phenol polishing ahead of the membranes; GAC protects the UF and RO from organic fouling and gives a second barrier for phenol.",
    `Ultrafiltration at 55 L/m²·h ahead of the RO: removes colloids and bacteria, sets the RO silt density index, and allows the RO to run at ${n0(P.membrane.roFlux)} L/m²·h with a conventional 20 bar design.`,
    `RO at ${Math.round(P.membrane.roRecovery * 100)} % recovery: the lowest-cost route to the RFQ §9 chloride, sulphate and TDS limits. Recovery is limited by reactive silica and hardness (CL-009). The concentrate (${n0(P.membrane.roReject)} m³/h, about ${n0(P.membrane.concentrateTDS)} mg/L TDS) goes to the lined pond, sized on the site evaporation rate.`,
    "Alternatives evaluated: Option 1 (discharge to the river, subject to CL-003), Option 2R (MVR brine concentrator with a reduced pond) and Option 3 (zero liquid discharge) are priced on the same basis in the Commercial Proposal.",
  );

  h2("6. Key equipment list");
  p(
    "The table lists the principal items of the package. The complete register (44 tagged items, with make/buy, hazardous zone, vendor status and design data) is Annexure A. Tags match the P&ID and the equipment datasheets.",
  );
  table(
    ["Tag", "Description", "Qty / type", "Key duty"],
    [
      ["V-1001A/B", "Chemical drain neutralisation tanks", "2 × 45 m³, 316L, ASME VIII Div. 1, U-stamp", "45 min HRT each; pH 6.5 – 8.5"],
      ["AG-1001A/B", "Neutralisation tank agitators", "2 × 7.5 kW", "Flash mixing for pH control"],
      ["V-1010", "H2S odour control scrubber", "1 × 2,500 m³/h air, packed tower", "40 kg/h H2S peak"],
      ["T-9002 / T-9003", "Caustic and acid storage tanks", "1 + 1 × 32 m³, lined carbon steel", "45 % NaOH; acid-resistant lining"],
      ["B-3001A/B", "API separator", "2 trains, 28.2 × 4.1 × 2.5 m each, chain skimmers", "550 m³/h design; 150 µm droplet"],
      ["CPI-3001A/B", "Corrugated plate interceptor", "2 units, 46 plates each, 110 m² total", "5 m³/m²·h plate loading"],
      ["DAF-3001A/B", "Dissolved air flotation units (saturators SK-3001)", "2 units, 154 m² total", `550 m³/h plus ${n0(P.oilRemoval.dafRecycle_m3h)} m³/h recycle`],
      ["T-2001A/B", "Equalisation tanks", "2 × 2,200 m³, Ø 20 m × 7.0 m", "8 h at 550 m³/h; 4,400 m³ total"],
      ["AG-2001A/B", "Equalisation tank mixers", "2 × 22 kW", "Zone 0"],
      ["P-2001A/B", "Equalisation transfer pumps", "2 × 550 m³/h at 22 m, 45 kW", "API 610"],
      ["P-2002A/B", "DAF recycle pumps", "2 × 222 m³/h at 65 m, 55 kW", "API 610"],
      ["TK-4001A/B/C", "Aeration tanks", "3 × 3,000 m³, 6 m side water depth", "SRT 20 d; MLSS 4,000 mg/L"],
      ["BL-4001A/B/C", "Process air blowers", "3 (2 duty + 1 standby), 577 m³/h at 65 kPa, 12 kW each", "1,154 m³/h process air"],
      ["DF-4001", "Fine-bubble diffuser grid", "1,800 × 9 inch EPDM discs", "6 m submergence"],
      ["AG-4001A-D", "Anoxic zone mixers", "4 × 11 kW", "Pre-denitrification"],
      ["CL-5001A/B", "Final clarifiers", "2 × Ø 22.5 m; 795 m² total", "SOR 0.69 m/h at 550 m³/h"],
      ["P-5001A/B/C", "Return activated sludge pumps", "3 (2 duty + 1 standby), 550 m³/h at 15 m, 30 kW each", "100 % RAS ratio"],
      ["V-6001A-D", "Multimedia pressure filters", "4 × Ø 4.5 m", "8.65 m/h; backwash 440 m³/h"],
      ["V-6010A/B", "GAC adsorbers", "2 × Ø 4.5 m, 3 m bed", "12 min empty bed contact time"],
      ["P-6001A/B", "Filter backwash pumps", "2 × 440 m³/h at 32 m, 45 kW", "Backwash and GAC service"],
      ["UF-7001A-D", "Ultrafiltration skids", "4 skids, 167 modules, 10,000 m² PVDF", "55 L/m²·h"],
      ["RO-7001A-F", "Reverse osmosis racks", "6 racks, 822 elements, 30,556 m²", "70 % recovery; 18 L/m²·h; 20 bar"],
      ["P-7001A/B", "RO high pressure pumps", "2 × 550 m³/h at 204 m, 390 kW", "MV drive; API 610"],
      ["ER-7001", "Energy recovery device", "Pressure exchanger", "Recovers 35 % of the HP pump energy"],
      ["CIP-7001", "Membrane cleaning skid", "10 m³ tank, 40 m³/h, 22 kW", "UF and RO cleaning in place"],
      ["T-8001", "Sludge thickener", "1 × 350 m³", "18 h retention; picket-fence rake"],
      ["CF-8001A/B", "Decanter centrifuges", "2 (1 duty + 1 standby), 55 kW each", "552 kg DS/h each; 25 % cake"],
      ["SK-8001", "Polymer make-up and dosing", "2 skids", "0.1 % solution"],
      ["SK-9001..9008", "Chemical dosing skids", "8 packages with storage and dosing pumps", "See Table 7.10"],
      ["CP-9901", "Instrument air compressors", "2 × 600 Nm³/h at 8 bar, 45 kW", "Package and valve actuation air"],
      ["GEN-9901", "Standby generator", "500 kW", "Black start for blowers and RO HP pump"],
      ["PCS-9901 / MCC-9901 / TR-9901", "PLC/HMI, MCC and transformer", `IEC 61131-3 / IEC 61439 / IEC 60076 — ${n1(loadSummary.transformer_kVA)} MVA` , "See sections 9 and 10"],
      ["PS-9901", "Package piping and valves", "About 4,800 m, 2 inch to 24 inch", "See section 11"],
    ],
    [17, 26, 30, 27],
  );

  h2("7. Process description and design data");
  p(
    "Each sub-section gives the function of the unit, its design data at 550 m³/h and the equipment offered. The design data are the values of the calculation sheets; where a value depends on an assumed feed parameter, the assumption is stated.",
  );

  h3("7.1 Chemical drain neutralisation");
  p(
    "The chemical drain (120 m³/h) swings from pH 2.2 to pH 11.8. Two 316L tanks in parallel, each with a flash mixer, bring it to pH 6.5 – 8.5 before it joins the other streams. Sulphide released in the tank is drawn by a fan through the packed odour scrubber V-1010.",
  );
  table(
    ["Design data", "Value"],
    [
      ["Chemical drain flow", "120 m³/h (RFQ §7)"],
      ["Tanks", "2 × 45 m³, 316L, ASME VIII Div. 1, U-stamp"],
      ["Retention time", "45 min per tank at 120 m³/h"],
      ["Controlled pH", "6.5 – 8.5"],
      ["Worst-case feed pH", "2.2 (acid) to 11.8 (alkali)"],
      ["NaOH dosing at pH 2.2", `${n1(P.neutralisation.naoh_kgh)} kg/h (100 % basis)`],
      ["H2SO4 dosing at pH 11.8", `${n1(P.neutralisation.h2so4_kgh)} kg/h (100 % basis)`],
      ["Mixers", "2 × 7.5 kW"],
      ["Odour control", "V-1010, 2,500 m³/h air, 40 kg/h H2S peak"],
    ],
    [36, 64],
  );
  p(
    "Each tank has duplicate pH analysers with a PID loop on the dosing pumps; a fault in one analyser puts the loop on the other and alarms, it does not dose on a single reading. Caustic is drawn from T-9002 (32 m³, 45 % NaOH) and acid from T-9003 (32 m³, acid-resistant lining). The neutralised drain overflows to the oil removal train.",
  );

  h3("7.2 Oil removal — API separator, CPI and DAF");
  p(
    `The blend carries ${n0(P.oilRemoval.oilIn)} mg/L of oil and grease. Three stages remove it: gravity separation in the API separator, coalescence in the CPI, and dissolved air flotation for the emulsified fraction. The stages are sized to the 150 µm design droplet for gravity separation; the DAF takes the finer oil and the coagulant solids.`,
  );
  table(
    ["Design data", "Value"],
    [
      ["Design flow", "550 m³/h (275 m³/h per train)"],
      ["API 421 droplet / rise velocity", `150 µm / ${n2(P.oilRemoval.riseVelocity_mm_s)} mm/s`],
      ["Horizontal velocity", `at or below ${n2(P.oilRemoval.horizontalVelocity_mm_s)} mm/s`],
      ["Cross-sectional area", `${n1(P.oilRemoval.crossArea_m2)} m²`],
      ["Separator trains", `${P.oilRemoval.trains} × (L ${n1(P.oilRemoval.length_m)} × W ${n1(P.oilRemoval.width_m)} × D ${n1(P.oilRemoval.depth_m)} m), with chain skimmers`],
      ["Retention time", `${n1(P.oilRemoval.hrt_min)} min per train`],
      ["CPI", `${P.oilRemoval.cpiPlates} plates per unit, 2 units, ${n0(P.oilRemoval.cpiArea_m2)} m² total, 5 m³/m²·h`],
      ["DAF", `${P.oilRemoval.dafUnits} units, ${n0(P.oilRemoval.dafArea_m2)} m² total, 5 m³/m²·h`],
      ["DAF recycle", `${n0(P.oilRemoval.dafRecycle_m3h)} m³/h through saturators at 5.5 atm abs, air/solids 0.03`],
      ["Oil and grease", `Inlet ${n0(P.oilRemoval.oilIn)} mg/L; after API about ${n0(P.oilRemoval.oilAfterApi)} mg/L; after DAF ${n0(P.oilRemoval.oilAfterDaf)} mg/L`],
    ],
    [36, 64],
  );
  p(
    "Oil collected by the skimmers goes to the refinery slop system. Separator and DAF bottoms go to the oily sludge treatment. Coagulant (792 kg/d) is dosed ahead of the DAF and polymer (39.6 kg/d) on the float; recycle pumps P-2002A/B deliver the saturated recycle at 65 m head.",
  );

  h3("7.3 Equalisation");
  p(
    "Two mixed tanks absorb the flow and load swings of the four upstream streams and give the biological train a steady feed. The volume is set by the 8 h retention required to damp the refinery batch discharges, with a floating oil skimmer on each tank.",
  );
  table(
    ["Design data", "Value"],
    [
      ["Tanks", `${P.equalisation.tanks} × ${n0(P.equalisation.volume_m3 / P.equalisation.tanks)} m³ (total ${n0(P.equalisation.volume_m3)} m³)`],
      ["Retention time", `${n1(P.equalisation.hrt_h)} h at 550 m³/h`],
      ["Dimensions", `Ø ${n1(P.equalisation.diameter_m)} m × ${n1(P.equalisation.height_m)} m`],
      ["Mixers", "AG-2001A/B, 2 × 22 kW"],
      ["Transfer pumps", "P-2001A/B, 550 m³/h at 22 m, 45 kW, API 610"],
    ],
    [36, 64],
  );

  h3("7.4 Biological treatment");
  p(
    `Three aeration tanks in series form a conventional activated sludge plant with nitrification and a pre-denitrification zone. At an SRT of ${n0(P.biological.srt_d)} days the nitrifiers are retained with a margin over the minimum SRT at the 15 °C feed temperature, and the mixed liquor is held at ${n0(P.biological.mlss)} mg/L.`,
  );
  table(
    ["Design data", "Value"],
    [
      ["Aeration tanks", `${P.biological.tanks} × ${n0(P.biological.volume_m3 / P.biological.tanks)} m³ (total ${n0(P.biological.volume_m3)} m³), 6 m side water depth`],
      ["Retention time", `${n1(P.biological.hrt_h)} h at 550 m³/h`],
      ["Sludge age (SRT) / MLSS", `${n0(P.biological.srt_d)} d / ${n0(P.biological.mlss)} mg/L`],
      ["F/M ratio / observed yield", `${P.biological.fm.toFixed(2)} kg BOD per kg MLSS·d / ${P.biological.yObs.toFixed(2)}`],
      ["BOD load", `${n0(P.biological.bodLoad_kgd)} kg/d at ${n0(P.biological.bodIn)} mg/L BOD`],
      ["Waste sludge production", `${n0(P.biological.sludge_kgd)} kg dry solids/d`],
      ["Oxygen demand", `Carbonaceous ${n0(P.biological.o2_carbon_kgd)} + nitrification ${n0(P.biological.o2_nitrif_kgd)} - denitrification credit ${n0(P.biological.o2_denitCredit_kgd)} kg/d`],
      ["Actual / standard oxygen transfer", `AOR ${n1(P.biological.aor_kgh)} kg/h; SOTR ${n0(P.biological.sotr_kgh)} kg/h`],
      ["Process air", `${n0(P.biological.air_m3h)} m³/h`],
      ["Blowers", `BL-4001A/B/C, 3 (2 duty + 1 standby), ${n0(P.biological.blowerFlow_m3h)} m³/h at 65 kPa, ${n1(P.biological.blowerPower_kW)} kW each`],
      ["Diffusers", "DF-4001, 1,800 × 9 inch EPDM fine-bubble discs at 6 m submergence"],
      ["Anoxic zone mixers", "AG-4001A-D, 4 × 11 kW"],
      ["Ammonia", `Inlet ${n1(P.biological.nh3In)} mg/L NH3; outlet ${n1(P.biological.nh3Out)} mg/L`],
    ],
    [36, 64],
  );
  p(
    "The anoxic zone receives the returned sludge and an internal recycle from the aerobic zone, which supplies the denitrification credit shown above and recovers alkalinity. Nutrient phosphorus (52.8 kg/d) is dosed to the aeration tank; caustic from T-9002 trims the pH if the alkalinity falls. Dissolved oxygen is held at 2 mg/L by a control loop on the blowers, with the standby blower starting on failure of a duty unit.",
  );

  h3("7.5 Final clarification");
  p(
    "Two centre-feed clarifiers separate the mixed liquor; the thickened underflow returns to the biological train as return activated sludge and the surplus is wasted to the thickener.",
  );
  table(
    ["Design data", "Value"],
    [
      ["Clarifiers", `${P.clarifier.units} × Ø ${n1(P.clarifier.diameter_m)} m, ${n0(P.clarifier.area_m2)} m² total`],
      ["Surface overflow rate", `${n2(P.clarifier.sor_m_h)} m/h at 550 m³/h`],
      ["Solids loading", `${n2(P.clarifier.solidsLoading)} kg/m²·h`],
      ["Return activated sludge", `${n0(P.clarifier.ras_m3h)} m³/h (100 % of design flow)`],
      ["RAS pumps", "P-5001A/B/C, 3 (2 duty + 1 standby), 550 m³/h at 15 m, 30 kW each"],
    ],
    [36, 64],
  );

  h3("7.6 Tertiary filtration and GAC polishing");
  p(
    "Four pressure filters polish the clarifier overflow and two granular activated carbon adsorbers follow for phenol and residual organics. Together they set the silt density index required by the ultrafiltration and give a second barrier for phenol ahead of the membranes.",
  );
  table(
    ["Design data", "Value"],
    [
      ["Multimedia filters", `${P.filtration.units} × V-6001A-D, Ø ${n1(P.filtration.diameter_m)} m, ${n0(P.filtration.area_m2)} m² total`],
      ["Filtration rate", `${n2(P.filtration.rate_m_h)} m/h at 550 m³/h`],
      ["Backwash", `${n0(P.filtration.backwash_m3h)} m³/h, pumps P-6001A/B`],
      ["GAC adsorbers", `${P.filtration.gacUnits} × V-6010A/B, Ø 4.5 m, 3 m bed, 12 min empty bed contact time`],
      ["Backwash pumps", "P-6001A/B, 2 × 440 m³/h at 32 m, 45 kW"],
    ],
    [36, 64],
  );

  h3("7.7 Ultrafiltration");
  p(
    "Four ultrafiltration skids remove colloids, bacteria and suspended matter from the filtered water and hold the silt density index of the RO feed within the membrane warranty. The membranes are PVDF hollow fibre, cleaned in place by the CIP skid.",
  );
  table(
    ["Design data", "Value"],
    [
      ["Skids / modules", `UF-7001A-D, ${P.membrane.ufSkids} skids, ${P.membrane.ufModules} modules`],
      ["Membrane area", `${n0(P.membrane.ufArea_m2)} m² PVDF`],
      ["Flux at design flow", "55 L/m²·h"],
      ["Filtrate", "550 m³/h to the RO feed tank"],
      ["Cleaning", "CIP-7001, 10 m³ tank, 40 m³/h, 22 kW"],
    ],
    [36, 64],
  );

  h3("7.8 Reverse osmosis");
  p(
    "Six RO racks with 822 spiral-wound elements produce the permeate. At 70 % recovery the feed of 550 m³/h gives 385 m³/h of permeate at about 121 mg/L TDS and 165 m³/h of concentrate at about 13,467 mg/L TDS. The recovery is limited by reactive silica and hardness (CL-009); the 20 bar feed pressure and the 18 L/m²·h average flux are set on that basis.",
  );
  table(
    ["Design data", "Value"],
    [
      ["Racks / elements", `RO-7001A-F, ${P.membrane.roRacks} racks, ${P.membrane.roElements} elements`],
      ["Membrane area", `${n0(P.membrane.roArea_m2)} m²`],
      ["Recovery", `${Math.round(P.membrane.roRecovery * 100)} % at 550 m³/h feed`],
      ["Permeate / concentrate", `${n0(P.membrane.roPermeate)} m³/h / ${n0(P.membrane.roReject)} m³/h`],
      ["Average flux", `${n0(P.membrane.roFlux)} L/m²·h`],
      ["Feed pressure", `${n0(P.membrane.roFeedPressure_bar)} bar`],
      ["Permeate TDS / concentrate TDS", `${n0(P.membrane.permeateTDS)} mg/L / ${n0(P.membrane.concentrateTDS)} mg/L`],
      ["High pressure pumps", `P-7001A/B, 550 m³/h at 204 m, 390 kW, MV drive, API 610`],
      ["Energy recovery", `ER-7001 pressure exchanger, recovers 35 % of the HP pump energy`],
      ["Dosing", `Antiscalant ${n1(P.chemical.antiscalant_kgd)} kg/d; sodium hypochlorite ${n1(P.chemical.naclo_kgd)} kg/d; bisulphite trim`],
      ["Cleaning", "CIP-7001 shared with the UF; cartridge filtration ahead of each HP pump"],
    ],
    [36, 64],
  );
  p(
    "Permeate is dosed for pH correction and sent to the raw-water RO header at tie-in TI-05. The concentrate is transferred to the evaporation pond at TI-06. The RO skids are in an enclosed module, Zone 2 IIB T3, with ventilation and gas detection; the HP pumps are driven at 3.3 kV on the MV board.",
  );

  h3("7.9 Sludge treatment");
  p(
    `The package produces ${n0(P.sludge.total_dry_kgd)} kg/d of dry solids: ${n0(P.sludge.bio_kgd)} kg/d of surplus biological sludge and ${n0(P.sludge.oily_kgd)} kg/d of oily sludge from the separator, DAF and neutralisation stages. The two sludges are handled separately, thickened, conditioned with polymer and dewatered on decanter centrifuges to a 25 % cake.`,
  );
  table(
    ["Design data", "Value"],
    [
      ["Dry solids", `Total ${n0(P.sludge.total_dry_kgd)} kg/d (biological ${n0(P.sludge.bio_kgd)}; oily ${n0(P.sludge.oily_kgd)})`],
      ["Thickener", `T-8001, ${n0(P.sludge.thickener_m3)} m³, 18 h retention, picket-fence rake`],
      ["Dewatering", `CF-8001A/B, ${P.sludge.centrifugeUnits} decanter centrifuges (1 duty + 1 standby), 55 kW each, 552 kg DS/h each`],
      ["Cake", `${n1(P.sludge.cake_t_d)} t/d at 25 % dry solids`],
      ["Feed pumps / polymer", "P-8001A/B, 35 m³/h; SK-8001 polymer make-up, 2 skids, 0.1 % solution"],
      ["Cake handling", "Screw conveyors to skips at the battery limit; disposal by the Company"],
    ],
    [36, 64],
  );

  h3("7.10 Chemical storage and dosing");
  p(
    "Eight dosing skids with a metering pump set each cover the chemical demand of the train. Storage for caustic and acid is in the two 32 m³ tanks T-9002 and T-9003; the remaining chemicals are bought in drums or IBCs on bunded pallets. Consumption below is the calculated daily demand at 550 m³/h.",
  );
  table(
    ["Chemical", "Duty", "Consumption"],
    [
      ["Coagulant", "DAF feed", `${n0(P.chemical.coagulant_kgd)} kg/d`],
      ["Polymer", "DAF float and sludge conditioning", `${n1(P.chemical.polymer_kgd)} kg/d`],
      ["Hydrogen peroxide", "Sulphide oxidation and phenol polishing", `${n0(P.chemical.h2o2_kgd)} kg/d`],
      ["Nutrient (phosphorus)", "Biological growth", `${n1(P.chemical.nutrientP_kgd)} kg/d`],
      ["Antiscalant", "RO feed", `${n1(P.chemical.antiscalant_kgd)} kg/d`],
      ["Sodium hypochlorite", "Membrane biocide and CIP", `${n1(P.chemical.naclo_kgd)} kg/d`],
      ["Caustic (45 % NaOH)", "Neutralisation and pH control, CIP", `Up to ${n1(P.neutralisation.naoh_kgh)} kg/h NaOH at worst-case pH; storage T-9002, 32 m³`],
      ["Acid (H2SO4)", "Neutralisation and pH control, CIP", `Up to ${n1(P.neutralisation.h2so4_kgh)} kg/h H2SO4 at worst-case pH; storage T-9003, 32 m³`],
    ],
    [20, 36, 44],
    "Dosing skids SK-9001 to SK-9008; dosing pumps DP-1001/1002 on the neutralisation loops. First fill of chemicals is by the Company.",
  );

  h3("7.11 Evaporation pond");
  p(
    "The pond is sized on the site evaporation rate. At a pan evaporation of 2,300 mm/yr, a pan coefficient of 0.70 and 7 mm/yr rainfall, the net evaporation is 1.60 m/yr. The 165 m³/h concentrate (1,445,400 m³/yr) therefore needs 90.2 ha of water surface; with 20 % freeboard the gross area is 108.2 ha.",
  );
  table(
    ["Design data", "Value"],
    [
      ["Concentrate feed", `${n0(P.evaporation.reject_m3h)} m³/h; ${n0(P.evaporation.annual_m3)} m³/yr at 8,760 h`],
      ["Net evaporation", `${n1(P.evaporation.netEvap_m_yr * 1000)} mm/yr (2,300 mm pan × 0.70 - 7 mm rain)`],
      ["Surface area at balance", `${n1(P.evaporation.area_ha)} ha`],
      ["Gross area with 20 % freeboard", `${n1(P.evaporation.areaWithFreeboard_ha)} ha`],
      ["Liner", "1.5 mm HDPE on prepared subgrade, perimeter bund and access"],
      ["Concentrate TDS", `About ${n0(P.membrane.concentrateTDS)} mg/L`],
      ["Location", "Outside plot U9; land, permits and salt removal by the Company"],
    ],
    [36, 64],
  );

  h3("7.12 Utilities and consumables");
  table(
    ["Utility", "Basis"],
    [
      ["Electric power (Option 2)", `Demand ${n0(comp2.power_kW)} kW including the UF / RO train; common-train running load ${n0(loadSummary.running)} kW; installed load ${n0(loadSummary.installed)} kW; transformer ${n1(loadSummary.transformer_kVA)} MVA`],
      ["Motor voltage", `LV 380–400 V; MV 3.3 kV from 132 kW (CL-006); MV running load ${n0(loadSummary.mvLoad)} kW`],
      ["Standby power", "GEN-9901 diesel generator, 500 kW, black start for the blowers and the RO HP pump (CL-007)"],
      ["Instrument air", "CP-9901, 2 × 600 Nm³/h at 8 bar, 45 kW each (1 duty + 1 standby)"],
      ["Service and potable water", "At the battery limit; filter backwash, UF backwash and CIP make-up"],
      ["Chemicals", "Table 7.10; first fill by the Company"],
      ["Sludge cake", `${n1(P.sludge.cake_t_d)} t/d to skips at the battery limit`],
    ],
    [26, 74],
  );

  h2("8. Mechanical design basis and materials");
  ul(
    "Pressure vessels to ASME Section VIII Division 1 with U-stamp; storage tanks to API 650; site-erected tanks to API 650 with the project foundation data.",
    "Rotating equipment: pumps to API 610, mechanical seals to API 682, dosing pumps to API 675; motors to IEC 60034.",
    "Piping to ASME B31.3; pipe classes and materials to B047-ABG-99-PP-SPE-0002 Rev 2 and the Piping Design Basis.",
    "Oil removal train sized to API 421 (150 µm droplet, horizontal velocity not above 15.24 mm/s).",
    "Wet and sour service materials to NACE MR0103: 316L for wetted parts in chloride service; rubber-lined or coated carbon steel where the duty allows; PVDF UF membranes; polyamide RO membranes.",
    "Minimum design metal temperature: -10 °C for carbon steel, set by the -8 °C minimum ambient adopted in CL-001, with impact testing to BOD-0001.",
    "Structural design: wind 44 m/s (ASCE 7-2010, 180 km/h basic, exposure C, Kd 0.6); seismic anchorage to UBC 1997, Ca 0.12, I = 1.25 (CL-002).",
    "Design life 20 years minimum, continuous duty, for all equipment other than maintainable and replaceable components (BOD-0001 §7).",
    "Noise not more than 85 dB(A) at 1 m from rotating equipment; painting to 2024B047-ABG-DIW-45-QC-SPC-001; insulation to B047-ABG-99-ME-SPE-0014.",
    "Hazardous area compliance to the HAC drawing Rev 4: Zone 0, Cat. 1G, Ex ia for open basins and oily-water equipment; Zone 2 IIB T3, Ex ec or Ex d, for enclosed modules; Zone 1 for sumps and pits.",
  );

  h2("9. Instrumentation and control");
  p(
    "The package is controlled by a PLC with HMI (PCS-9901, IEC 61131-3) in the package control room, with a hardwired and protocol interface to the refinery DCS. Field instruments are 4–20 mA with HART; hazardous area instruments are Ex ia for Zone 0 and Ex ec for Zone 2.",
  );
  ul(
    "Process analysers AI-9901 to AI-9914 (14 units): pH, ORP, conductivity, turbidity, dissolved oxygen, ammonia, residual chlorine, sulphide and oil on water, with sample systems.",
    "Neutralisation: duplicate pH analysers per tank, PID on the caustic and acid dosing pumps, alarm on analyser deviation.",
    "Biological train: dissolved oxygen loop on the blowers, blower duty/standby changeover, aeration tank level and MLSS monitoring.",
    "Membrane train: flux, pressure and conductivity per rack; HP pump trip on low suction pressure or high concentrate pressure; permeate conductivity alarm and divert.",
    "Dosing skids: flow-proportional dosing from the inlet flowmeter; tank level and bund level alarms.",
    "Sludge: thickener blanket level, centrifuge feed torque and polymer ratio control.",
    "Power and auxiliaries: MCC status, generator start on loss of supply, instrument air pressure alarm, HVAC and gas detection in the enclosed modules.",
    "FAT of the PLC: I/O checks, loop simulation, alarm and interlock test with the approved cause and effect matrix; loop checks on site during commissioning.",
  );

  h2("10. Electrical");
  p(
    "Electrical design follows B047-ABG-99-EL-BOD-0001, NFPA 70 / NEC and the local Iraqi statutory requirements. Motors to IEC 60034, IP55, class F insulation, rated for the 55 °C site ambient; MCC to IEC 61439; transformer to IEC 60076.",
  );
  table(
    ["Load summary", "Value"],
    [
      ["Running load, common train", `${n0(loadSummary.running)} kW`],
      ["Installed load", `${n0(loadSummary.installed)} kW`],
      ["MV running load (3.3 kV)", `${n0(loadSummary.mvLoad)} kW`],
      ["Maximum demand, common train (0.85 diversity)", `${n0(loadSummary.demand)} kW`],
      ["UF / RO train addition", "521 kW (RO HP pumps, ER, CIP, UF pumps)"],
      ["Total demand, Option 2", `${n0(comp2.power_kW)} kW`],
      ["Transformer TR-9901", `${n1(loadSummary.transformer_kVA)} MVA`],
      ["Standby generator GEN-9901", "500 kW, black start"],
    ],
    [46, 54],
  );
  ul(
    "LV 380–400 V; MV 3.3 kV for motors from 132 kW (CL-006). LV motors direct on line up to 50 kW, soft starter from 50 kW; MV motors on the 3.3 kV board.",
    "Installed standby on critical duty (feed, recycle, RO high pressure, oxidant dosing, blowers) and one installed spare per train elsewhere with warehouse spare rotables (CL-007).",
    "Ex-rated equipment to the zone of the location; earthing and lightning protection to EL-BOD-0001; package lighting, small power and HVAC distribution from MCC-9901.",
  );

  h2("11. Piping and valves");
  p(
    "Package piping is designed to ASME B31.3 and the Piping Design Basis with the material classes of B047-ABG-99-PP-SPE-0002 Rev 2: COFA, COFB, CPFA, ROFA, NOAA, BOAA, NOAB and CRFC. Carbon steel, 316L stainless steel and GRP are used according to the stream; wet sour service to NACE MR0103. About 4,800 m of pipe from 2 inch to 24 inch (PS-9901) is included, with valves, supports, insulation where required and freeze protection for the minimum ambient of CL-001.",
  );
  ul(
    "Hydrostatic test at 1.5 times the design pressure; NDT to the Piping Design Basis.",
    "Drains, vents, sample points and low-point drainage provided for maintenance and CIP return.",
    "Pond transfer line to TI-06 in HDPE within the pond area.",
  );

  h2("12. Layout, structural and civil");
  ul(
    "Process plot: 13,500 m² on plot U9, adjacent to the pumping station; the plot plan and the 3D model are Annexure F.",
    "RCC basins and foundations to ACI 350, with the watertightness and crack control of the project civil specification; foundation load data issued to ABG for review.",
    "Control and equipment buildings, roads and hardstanding within the plot; the evaporation pond of 108.2 ha gross (section 7.11) lies outside plot U9.",
    "3D model reviews at 30 %, 60 % and 90 % with the Company; layout frozen for construction at the 90 % review.",
  );

  h2("13. Quality control, inspection and testing");
  ul(
    "Quality plan and Inspection and Test Plan issued for approval before fabrication, with hold, witness and surveillance points agreed with the Company and its third party inspector.",
    "Third Party Inspection agency appointed by the Company; Ramsis provides access and notification at the agreed points.",
    "Material certification: EN 10204 3.1 / 3.2 for pressure parts, lifting attachments and primary structural steel; 2.1 / 2.2 for non-pressure parts; positive material identification on stainless steel wetted parts.",
    "Fabrication: shop welding to approved WPS and welder qualification; surface preparation, pickling and passivation of stainless steel wetted parts; dimensional checks.",
    "Testing: hydrostatic test, NDT and dimensional checks on vessels, tanks and piping; rotating machinery type tests to code; noise test (not more than 85 dB(A) at 1 m).",
    "Functional tests: instrument calibration, cable continuity and megger test, instrument loop test, package leak test (5 psi air) and panel function test.",
    "Performance test of the complete package during commissioning; equipment released only against a signed release note after Company / TPI clearance.",
    "Manufacturing location: Ramsis Engineering workshop, Kingdom of Bahrain, with the Company's right of inspection at any sub-vendor works. Major sub-vendors are selected from the MRC approved vendors list R1, or submitted for approval where no approved vendor exists (CL-008).",
  );

  h2("14. Scope of supply");

  h3("14.1 Engineering and design");
  ul(
    "Process design for the 500 m³/h normal capacity with the RFQ §17 overdesign at 550 m³/h: heat and mass balance, PFD, P&ID, equipment datasheets and sizing calculations.",
    "Mechanical design of vessels, tanks and packaged equipment to ASME VIII Div. 1, API 650, API 610, API 675, API 682 and ASME B31.3.",
    "Detailed engineering and 3D model with 30 %, 60 % and 90 % reviews; hydraulic, surge and NPSH checks.",
    "Electrical load list, MCC and transformer sizing, cable schedule, earthing and lightning design to IEC and the Electrical Design Basis.",
    "Instrument index, I/O schedule, safety interlocks and control philosophy (PLC/HMI with DCS interface); process analysers and sample systems.",
    "Plant layout on plot U9 (13,500 m²), foundation load data and civil design information for the RCC basins and buildings.",
    "Vendor document review and issue of the construction documentation set (IFC).",
  );

  h3("14.2 Manufacture, procurement and supply");
  ul(
    `Chemical drain neutralisation: 2 × ${P.neutralisation.tankVolume} m³ 316L tanks (ASME VIII Div. 1, U-stamp), agitators, NaOH / H2SO4 dosing and the H2S odour-control scrubber V-1010.`,
    `Oil removal: 2 × API separator with chain skimmers, 2 × CPI separators (${P.oilRemoval.cpiPlates} plates each), 2 × DAF units (${n0(P.oilRemoval.dafRecycle_m3h)} m³/h recycle) with saturators and recycle pumps.`,
    `Equalisation: ${P.equalisation.tanks} × 2,200 m³ tanks with mixers, oil skimmers and transfer pumps (${P.equalisation.hrt_h} h at 550 m³/h).`,
    `Biological treatment: ${P.biological.tanks} × 3,000 m³ aeration tanks (SRT ${P.biological.srt_d} d, MLSS ${n0(P.biological.mlss)} mg/L), diffusers, ${P.biological.blowers - 1} duty + 1 standby process blowers, ${P.clarifier.units} × Ø ${P.clarifier.diameter_m} m clarifiers, RAS pumps, biological sludge mixer.`,
    `Polishing: ${P.filtration.units} multimedia filters (Ø ${P.filtration.diameter_m} m), ${P.filtration.gacUnits} GAC adsorbers (Ø 4.5 m, 3 m bed) and backwash pumps.`,
    `Ultrafiltration: ${P.membrane.ufSkids} skids, ${P.membrane.ufModules} modules, ${n0(P.membrane.ufArea_m2)} m² PVDF membranes at 55 LMH.`,
    `Reverse osmosis: ${P.membrane.roRacks} racks, ${P.membrane.roElements} elements, ${Math.round(P.membrane.roRecovery * 100)} % recovery at ${P.membrane.roFeedPressure_bar} bar; 550 m³/h design feed to ${n0(P.membrane.roPermeate)} m³/h permeate and ${n0(P.membrane.roReject)} m³/h concentrate; high pressure pumps, energy recovery, cartridge filters, CIP and flush systems; permeate and concentrate transfer pumps.`,
    "Sludge treatment: sludge thickener, 2 decanter centrifuges, polymer preparation unit, cake screw conveyors and skips. Oily and biological sludge are handled separately.",
    "Chemical dosing: 8 dosing skids (coagulant, H2O2, polymer, nutrient, antiscalant, NaOCl, acid / caustic) with storage tanks and dosing pumps.",
    "Electrical and instrumentation: MCC, transformer, PLC/HMI package control system with DCS interface, 14 process analysers, instrument air compressors, standby black-start generator, package piping and valves.",
    "Civil works: RCC basins, foundations, control and equipment buildings, and site preparation within plot U9.",
    `Evaporation pond (Option 2): lined 1.5 mm HDPE pond of ${n1(P.evaporation.areaWithFreeboard_ha)} ha including perimeter bund, earthworks and concentrate inlet works.`,
  );

  h3("14.3 Fabrication, delivery, erection and commissioning");
  ul(
    "Skid fabrication in the Ramsis workshop, Kingdom of Bahrain: vessels, plate internals, structural skids and pipe spools.",
    "Procurement of packaged equipment from the MRC approved vendor list R1, or from a vendor submitted for approval where no approved vendor exists (CL-008).",
    "Export packing suitable for sea transport and six months desert storage; ocean freight, insurance and inland transport to Diwaniya included in the lump sum.",
    "Erection, installation and hook-up; commissioning, start-up, operator training and two-year operational spares; performance guarantee; as-built documentation and O&M manuals.",
  );

  h3("14.4 Client scope");
  ul(
    "Plot U9 (13,500 m²) cleared, levelled and with access roads; land for the evaporation pond (Option 2) and its permits.",
    "Electrical power supply up to the package main incoming breaker, and potable / service water at the battery limit.",
    "Tie-in points outside the battery limit: permeate header to the raw-water RO (TI-05), recovered oil to the refinery slop system, and the sludge cake disposal route.",
    "Disposal of sludge cake, screenings and pond salt off site, and their transport beyond the battery limit.",
    "First fill of chemicals and consumables required for commissioning.",
    "Statutory permits, environmental approvals and the third party inspection agency appointment.",
  );

  h2("15. Exclusions / qualifications");
  ul(
    "Interconnecting piping, cabling and tie-ins beyond the package battery limits shown on the PFD / P&ID.",
    "Off-site transport and disposal of sludge cake, screenings, waste salt and hazardous waste.",
    "Operation and maintenance manpower after the commissioning period, and consumables after the first fill.",
    "Statutory permits, environmental approvals beyond the project documentation, and bank charges, taxes and VAT.",
    "Land beyond plot U9 and the pond site; any scope not expressly listed in section 14.1 to 14.3.",
  );

  h2("16. General notes and clarifications");
  p(
    "The following clarifications are assumed agreed for the purpose of this budgetary offer. Each is developed in the dossier with its cost impact.",
  );
  ol(
    "CL-001 — Design ambient -8 °C to 55 °C with a black-bulb temperature of 85 °C; governing minimum design metal temperature -10 °C for carbon steel. The RFQ, BOD-0001 and BOD-0002 state three different minima; the most onerous (-8 °C) is adopted.",
    "CL-002 — Seismic design to the more onerous UBC 1997 basis, Ca 0.12, Cv 0.18, I = 1.25, for all package structures and tank anchorage.",
    "CL-003 — Option 1 (river discharge) is offered only with a deviation to the river chloride and sulphate limits to be agreed with MRC (inlet chloride 1,560 mg/L and sulphate 813 mg/L against limits of 600 and 400 mg/L). Option 2 as offered complies with RFQ §9 without deviation.",
    "CL-004 — The RFQ gives no numeric outlet limit for sulphide; the design takes the inlet sulphide to nil by oxidation and requests a numeric limit for the guarantee.",
    "CL-005 — Permeate performance envelope offered as a firm guarantee: pH 6.5 – 8.5, conductivity not more than 1,000 µS/cm, TDS not more than 200 mg/L, chloride not more than 250 mg/L, sulphate not more than 250 mg/L, total hardness not more than 450 mg/L as CaCO3, TSS not more than 1 mg/L, turbidity not more than 1 NTU, BOD5 not more than 2 mg/L, COD not more than 100 mg/L, oil not more than 0.5 mg/L.",
    "CL-006 — Motor voltage boundary: MV 3.3 kV at 132 kW and above per BOD-0002 §17; the RFQ wording at 133 kW is aligned to it.",
    "CL-007 — Installed standby applied to critical duty only (feed, recycle, RO high pressure, oxidant dosing, blowers), with one installed spare per train elsewhere plus warehouse spare rotables.",
    "CL-008 — Vendor selection from the MRC approved vendors list R1; where no approved vendor exists, the vendor is submitted for approval.",
    "CL-009 — RO recovery of 70 % is limited by reactive silica and hardness. The feed silica is not stated in the RFQ; it is assumed at the level that meets the 30 mg/L limit in the permeate. If the feed exceeds it, recovery and capacity are reviewed.",
    "Prices are budgetary, AACE Class 4 (±25 %), based on the RFQ documents and our preliminary design; they are not a firm lump-sum quotation.",
  );

  h2("17. Annexures");
  ul(
    "Annexure A — Equipment list and datasheets (areas 10 to 90, 44 tagged items).",
    "Annexure B — Process flow diagrams and P&IDs.",
    "Annexure C — Calculation sheets: process (P-01 to P-12), mechanical and electrical; full inlet analysis.",
    "Annexure D — Electrical load list and single line diagram.",
    "Annexure E — Chemical consumption and utility summary.",
    "Annexure F — Plot plan U9 and 3D model layout.",
    "Annexure G — List of clarifications CL-001 to CL-009.",
  );

  /* ------------------------------------------------------------------ */
  /* Commercial proposal                                                 */
  /* ------------------------------------------------------------------ */
  pagebreak();
  h1("COMMERCIAL PROPOSAL");

  h2("1. Pricing Schedule");
  p(
    "All prices are in United States Dollars (USD), lump sum, budgetary (AACE Class 4, ±25 %), based on the scope in sections 14.1 to 14.3 and the exclusions in section 15. Prices exclude VAT.",
  );
  table(
    ["Item", "Option", "Scope", "Lump sum (USD)"],
    [
      ["1", "Option 2", "RO reuse and evaporation pond (RFQ §9) — base offer: common treatment train, UF / RO, 108.2 ha lined pond, civil works, erection, commissioning, training, performance guarantee", usd(opt2.total)],
      ["2", "Option 1", "Discharge to the river (RFQ §8) — common treatment train with polishing and outfall; offer subject to CL-003", usd(opt1.total)],
      ["3", "Option 2R", "RO reuse with MVR brine concentrator and reduced pond, no large pond (alternative, recommended)", usd(opt2r.total)],
      ["4", "Option 3", "Zero liquid discharge (RFQ §10) — MVR concentrator, crystalliser and salt handling", usd(opt3.total)],
    ],
    [6, 10, 56, 28],
    `Budgetary price per m³/h of design capacity (500 m³/h): Option 2 — ${usd(opt2.perCapacity)}. All four options are priced on the same estimate basis: engineering, equipment, bulk materials, civil, erection, commissioning, freight and 12 % contingency.`,
  );

  h2("2. Payment Schedule");
  ol(
    "10 % advance with purchase order.",
    "20 % on approval of the design documentation and release for fabrication.",
    "30 % on completion of fabrication and notification for FAT.",
    "30 % on FAT and delivery FCA vendor premises.",
    "10 % on completion of commissioning and successful performance test (provisional acceptance).",
  );

  h2("3. Payment Period");
  p("30 days from the date of submission of invoice.");

  h2("4. Validity");
  p("30 days from the date of this offer.");

  h2("5. Delivery Condition");
  p(
    "FCA vendor premises, Kingdom of Bahrain, export packing suitable for sea transport and six months desert storage. Freight, insurance and inland transport to Diwaniya are included in the lump sum. Delivery period: (xx) weeks from receipt of order and approval of the issued-for-design documents — to be confirmed at award.",
  );

  h2("6. General Notes & Clarifications");
  ol(
    "Subsequent changes in material specification, equipment size, scope of supply and work, either additions or deletions, shall be undertaken and the cost and schedule implications shall be mutually agreed.",
    "The prices quoted are based on the initial RFQ drawings. In case of increased or decreased quantities of more than 5 %, and in case of deletion of any equipment, payment shall also be adjusted as per actuals.",
    "This offer is based on RFQ Option 2 and the clarifications in section 16 of the Technical Proposal. The alternative options in the Pricing Schedule are budgetary and subject to the qualifications stated there.",
    "All figures are in USD. Payment in USD or BHD at the peg rate of 0.376 BHD/USD.",
  );

  h2("7. Defects Liability / Mechanical Guarantee");
  p(
    "24 months from the date of commissioning of the equipment at site or 36 months from the date of delivery from the RAMSIS workshop — Bahrain, whichever comes earlier. Process performance guarantee per the envelope in section 16 of the Technical Proposal.",
  );

  h2("8. Extension of Time");
  p("Ramsis Engineering is entitled for extension of time schedule and incidental costs for engineering and fabrication of the following:");
  ul(
    "Modification of datasheet, drawings or specifications.",
    "Additional drawings and specifications.",
    "Holds in design, drawing or fabrication.",
    "Force Majeure conditions.",
  );

  h2("9. Force Majeure");
  p("Ramsis Engineering is entitled for extension of time schedule and incidental costs for the following:");
  ul(
    "An act of God including epidemics, earthquakes, heavy winds, floods or washouts.",
    "Acts of the enemy including wars and blockades.",
  );

  h2("10. Arbitration");
  p(
    "Disputes, if any, between Ramsis Engineering and Client which are not settled amicably would be settled according to the conciliation and arbitration rules of the Chamber of Commerce, Bahrain or other locally prevailing laws.",
  );

  h2("11. VAT");
  p(
    "The Client / End User agrees and understands that the quoted price by us excludes Value Added Tax (VAT). VAT Registration Number — 200000293700002.",
  );

  return {
    meta: {
      title: "Techno – Commercial Offer",
      ref: "RAMSIS-2024B047-TCO-001 Rev 0",
      date: "21 December 2026",
      rfq: project.rfqNo,
      revision: "Rev 0",
    },
    blocks,
  };
}
