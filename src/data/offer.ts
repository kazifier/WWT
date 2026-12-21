/**
 * RAMSIS Techno-Commercial Offer — editable document model.
 *
 * Follows the structure of the sample offer: cover letter, Technical Proposal
 * (9 sections), Commercial Proposal (11 sections). The pricing schedule is
 * filled from the Option estimates so the document moves with the cost model;
 * every block carries a stable id so edits in the browser can be saved against
 * it.
 */
import { optionEstimates } from "@/lib/calc/cost";
import { process as P } from "@/lib/calc/process";
import { project } from "@/data/project";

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
export const OFFER_STORAGE_KEY = "b047-offer-draft-v1";

const usd = (v: number) => "$" + Math.round(v).toLocaleString("en-US");
const n0 = (v: number) => Math.round(v).toLocaleString("en-US");

export function buildOffer(): OfferModel {
  const est = (id: string) => optionEstimates.find((o) => o.id === id)!;
  const opt2 = est("opt2");
  const opt1 = est("opt1");
  const opt2r = est("opt2r");
  const opt3 = est("opt3");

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
  blocks.push({ kind: "p", id: id("p"), text: "Dear Sir," });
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
    "Our offer is based on the following process train: chemical drain neutralisation; API separator, CPI and DAF oil removal; equalisation; activated sludge biological treatment with nitrification and clarification; multimedia filtration and GAC polishing; ultrafiltration; reverse osmosis at 70 % recovery; and transfer of the RO concentrate to a lined evaporation pond. At design flow the RO delivers 385 m³/h of permeate to the raw-water RO header and 165 m³/h of concentrate to the pond.",
  );
  p(
    "The RFQ asks for three discharge routes. For completeness the Pricing Schedule also carries budgetary lump sums for Option 1 (discharge to the river, RFQ §8), Option 3 (zero liquid discharge, RFQ §10) and the alternative Option 2R (RO reuse with an MVR brine concentrator, no pond), which is our recommended route. All options use the same design basis, codes and cost basis, so they can be compared line for line.",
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

  h2("1. List of applicable enquiry documents");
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
    "The clarifications listed in section 9 of this Technical Proposal are assumed to be agreed for the purpose of this budgetary offer.",
  );

  h2("2. Scope of Work & Supply");

  h3("2.1 Engineering");
  ul(
    "Process design for the 500 m³/h design flow with the RFQ §17 overdesign at 550 m³/h: heat and mass balance, PFD, P&ID, equipment datasheets and sizing calculations.",
    "Mechanical design of vessels, tanks and packaged equipment to ASME VIII Div. 1, API 650, API 610, API 675, API 682 and ASME B31.3.",
    "Detailed engineering and 3D model with 30 %, 60 % and 90 % reviews; hydraulic, surge and NPSH checks.",
    "Electrical load list, MCC and transformer sizing, cable schedule, earthing and lightning design to IEC and the Electrical Design Basis.",
    "Instrument index, I/O schedule, SIL-rated loops and control philosophy (PLC/HMI with DCS interface); process analysers and sample systems.",
    "Plant layout on plot U9 (13,500 m²), foundation load data and civil design information for the RCC basins and buildings.",
    "Hazardous area compliance to drawing B047-ABG-03-PR-LAY-0001 Rev 4, Notes 14 and 17: open basins and oily-water equipment Zone 0 (Cat. 1G, Ex ia); enclosed modules Zone 2 IIB T3.",
    "Vendor document review and issue of the construction documentation set (IFC).",
  );

  h3("2.2 Codes and Regulation");
  ul(
    "RFQ 2024B047-MR-0022 Rev B and the project design basis documents listed in section 1.",
    "MRC and ABG specifications, and the MRC approved vendors list R1.",
    "ASME Section VIII Division 1, ASME B31.3, API 610, API 675, API 682, API 650 and API 421.",
    "IEC 60034, IEC 60079, IEC 60529, IEC 61131, IEC 61439 and IEC 60076.",
    "NFPA 70 / NEC and the local Iraqi statutory requirements.",
    "In case of conflict, the order of precedence stated in the RFQ applies.",
  );

  h3("2.3 Fabrication");
  ul(
    "Skid fabrication in the Ramsis workshop, Kingdom of Bahrain: vessels, plate internals, structural skids and pipe spools.",
    "Procurement of packaged equipment (blowers, membranes, high pressure pumps, decanter centrifuges, dosing pumps, analysers) from the MRC approved vendor list R1, or from a vendor submitted for approval where no approved vendor exists (CL-008).",
    "Painting and protective coating to 2024B047-ABG-DIW-45-QC-SPC-001; insulation to B047-ABG-99-ME-SPE-0014 where applicable.",
    "Surface preparation, pickling and passivation of stainless steel wetted parts.",
    "Factory acceptance test (FAT) and preparation for shipment.",
  );

  h2("3. Inspection and Test");
  ul(
    "Inspection and Test Plan issued for approval before fabrication, with hold, witness and surveillance points agreed with the Company and its third party inspector.",
    "Third Party Inspection (TPI) agency appointed by the Company from the approved list; Ramsis provides attendance and access at the agreed notification points.",
    "Hydrostatic test, NDT and dimensional checks on vessels, tanks and piping.",
    "Functional tests: instrument calibration, cable continuity and megger test, instrument loop test to the skid junction box, package leak test (5 psi air) and panel function test.",
    "Rotating machinery type tests to code; noise test (not more than 85 dB(A) at 1 m).",
    "Performance test of the complete package during commissioning; release of equipment against a signed release note only after Company / TPI clearance.",
  );

  h2("4. Material Certification");
  ul(
    "EN 10204 3.1 / 3.2 certificates for pressure parts, lifting attachments and primary structural steel.",
    "EN 10204 2.1 / 2.2 compliance certificates for non-pressure parts.",
    "Material traceability level 1 (type) and level 2 (compliance) per the project quality requirements.",
    "Positive material identification on stainless steel wetted parts.",
    "Design life 25 years for equipment other than maintainable and replaceable components (exceeds the 20-year minimum of BOD-0001 §7).",
  );

  h2("5. Manufacturing Location");
  p(
    "Ramsis Engineering workshop, Kingdom of Bahrain, with the Company's right of inspection at any sub-vendor works. Major sub-vendors for blowers, membranes, RO high pressure pumps, decanter centrifuges, dosing pumps and process analysers are selected from the MRC approved vendors list R1, or submitted for approval where the list has no governing vendor.",
  );

  h2("6. Delivery Conditions, Packing and Transportation");
  ul(
    "Delivery term: FCA vendor premises, Kingdom of Bahrain, as stated in the Commercial Proposal.",
    "Export packing suitable for sea transport and six months desert storage, protected against sand, dust, humidity and UV.",
    "Shipping marks and packing list per package; loose piping spools and valves boxed and itemised.",
    "Ocean freight, insurance and inland transport to Diwaniya are included in the lump sum.",
    "Delivery period: (xx) weeks from receipt of order and approval of the issued-for-design documents — to be confirmed at award.",
  );

  h2("7. Scope of Supply");

  h3("7.1 Ramsis — Scope of Supply");
  p("Design, engineering, manufacture, supply, erection, commissioning, training and performance guarantee of the complete 500 m³/h WWT package, comprising:");
  ul(
    `Chemical drain neutralisation: 2 × ${P.neutralisation.tankVolume} m³ 316L tanks (ASME VIII Div. 1, U-stamp), agitators, HCl / NaOH dosing pumps and H2S odour-control scrubber.`,
    `Oil removal: 2 × API separator with chain skimmers, 2 × CPI separators (${P.oilRemoval.cpiPlates} plates each), 2 × DAF units (${n0(P.oilRemoval.dafRecycle_m3h)} m³/h recycle) with saturators and recycle pumps.`,
    `Equalisation: ${P.equalisation.tanks} × 2,200 m³ tanks with mixers, oil skimmer and transfer pumps (${P.equalisation.hrt_h} h at 550 m³/h).`,
    `Biological treatment: ${P.biological.tanks} × 3,000 m³ aeration tanks (SRT ${P.biological.srt_d} d, MLSS ${n0(P.biological.mlss)} mg/L), diffusers, ${P.biological.blowers - 1} duty + 1 standby process blowers, ${P.clarifier.units} × Ø ${P.clarifier.diameter_m} m clarifiers, RAS pumps, biological sludge mixer.`,
    `Polishing: ${P.filtration.units} multimedia filters (Ø ${P.filtration.diameter_m} m) and ${P.filtration.gacUnits} GAC adsorbers (Ø 4.5 m, 3 m bed) for phenol removal.`,
    `Ultrafiltration: ${P.membrane.ufSkids} skids, ${P.membrane.ufModules} modules, ${n0(P.membrane.ufArea_m2)} m² PVDF membranes at 55 LMH.`,
    `Reverse osmosis: ${P.membrane.roRacks} racks, ${P.membrane.roElements} elements, ${P.membrane.roRecovery * 100} % recovery at ${P.membrane.roFeedPressure_bar} bar; 550 m³/h design feed to ${n0(P.membrane.roPermeate)} m³/h permeate and ${n0(P.membrane.roReject)} m³/h concentrate; high pressure pumps, cartridge filters, CIP and flush systems; permeate and concentrate transfer pumps.`,
    "Sludge treatment: sludge thickener, 2 decanter centrifuges, polymer preparation unit, cake screw conveyors and skips. Oily and biological sludge are handled separately.",
    "Chemical dosing: 8 dosing skids (coagulant, H2O2, polymer, nutrient, antiscalant, biocide, NaOCl, acid / caustic) with storage tanks and dosing pumps.",
    "Electrical and instrumentation: MCC, transformer, PLC/HMI package control system with DCS interface, 14 process analysers, instrument air compressors, standby black-start generator, package piping and valves.",
    "Civil works: RCC basins, foundations, control and equipment buildings, and site preparation within plot U9.",
    "Evaporation pond (Option 2): lined 1.5 mm HDPE pond of 108.2 ha including perimeter bund, earthworks and concentrate inlet works.",
  );
  p(
    "Also included: erection, installation and hook-up; commissioning, start-up, operator training and two-year operational spares; performance guarantee; as-built documentation and O&M manuals; transport to site.",
  );

  h3("7.2 Client — Scope of Supply");
  ul(
    "Plot U9 (13,500 m²) cleared, levelled and with access roads; land for the evaporation pond (Option 2) and its permits.",
    "Electrical power supply up to the package main incoming breaker, and potable / service water at the battery limit.",
    "Recycle and discharge tie-in points outside the battery limit: permeate header to the raw-water RO (TI-05), recovered oil to the refinery slop system, and the sludge cake disposal route.",
    "Disposal of sludge cake, screenings and pond salt off site, and their transport beyond the battery limit.",
    "First fill of chemicals and consumables required for commissioning.",
    "Statutory permits, environmental approvals and the third party inspection agency appointment.",
  );

  h2("8. Exclusions / Qualifications");
  ul(
    "Interconnecting piping, cabling and tie-ins beyond the package battery limits shown on the PFD / P&ID.",
    "Off-site transport and disposal of sludge cake, screenings, waste salt and hazardous waste.",
    "Operation and maintenance manpower after the commissioning period, and consumables after the first fill.",
    "Statutory permits, environmental approvals beyond the project documentation, and bank charges, taxes and VAT.",
    "Land beyond plot U9 and the pond site; any scope not expressly listed in section 7.1.",
  );

  h2("9. General Notes and Clarifications");
  ol(
    "Design ambient -8 °C to 55 °C with a black-bulb temperature of 85 °C; governing minimum design metal temperature -10 °C for carbon steel (CL-001). Seismic design to the more onerous UBC 1997 basis, Ca 0.12, I 1.25 (CL-002).",
    "Option 1 (river discharge) is offered only with a deviation to the river chloride and sulphate limits to be agreed with MRC (CL-003). Option 2 as offered complies with RFQ §9 without deviation.",
    "Permeate performance envelope offered as a firm guarantee: pH 6.5–8.5, conductivity not more than 1,000 µS/cm, TDS not more than 200 mg/L, chloride not more than 250 mg/L, sulphate not more than 250 mg/L, total hardness not more than 450 mg/L as CaCO3, TSS not more than 1 mg/L, turbidity not more than 0.1 NTU, BOD5 not more than 2 mg/L, COD not more than 50 mg/L, oil not more than 0.5 mg/L (closes CL-005).",
    "Motor voltage boundary at 132 kW and above on 3.3 kV (CL-006); installed standby per RFQ §11.1 as qualified in CL-007.",
    "RO recovery of 70 % is limited by silica and hardness. The feed silica is not stated in the RFQ; it is assumed at the level that meets the 30 mg/L limit in the permeate. If the feed exceeds it, recovery and capacity are reviewed (CL-009).",
    "Vendor selection from the MRC approved vendors list R1; where no approved vendor exists, the vendor is submitted for approval (CL-008).",
    "All electrical equipment, instruments and motors comply with the project HAC drawing B047-ABG-03-PR-LAY-0001 Rev 4: open basins and oily-water equipment Zone 0, enclosed modules Zone 2 IIB T3.",
    "Prices are budgetary, AACE Class 4 (±25 %), based on the RFQ documents and our preliminary design; they are not a firm lump-sum quotation.",
  );

  /* ------------------------------------------------------------------ */
  /* Commercial proposal                                                 */
  /* ------------------------------------------------------------------ */
  pagebreak();
  h1("COMMERCIAL PROPOSAL");

  h2("1. Pricing Schedule");
  p(
    "All prices are in United States Dollars (USD), lump sum, budgetary (AACE Class 4, ±25 %), based on the scope in section 7.1 and the exclusions in section 8. Prices exclude VAT.",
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
    "This offer is based on RFQ Option 2 and the clarifications in section 9 of the Technical Proposal. The alternative options in the Pricing Schedule are budgetary and subject to the qualifications stated there.",
    "All figures are in USD. Payment in USD or BHD at the peg rate of 0.376 BHD/USD.",
  );

  h2("7. Defects Liability / Mechanical Guarantee");
  p(
    "24 months from the date of commissioning of the equipment at site or 36 months from the date of delivery from the RAMSIS workshop — Bahrain, whichever comes earlier. Process performance guarantee per the envelope in section 9 of the Technical Proposal.",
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
