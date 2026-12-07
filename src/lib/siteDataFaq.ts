/**
 * On-device answer set for the five RFQ site-data requests.
 *
 * This is deliberately not a language model. Each entry is a fixed, reviewed
 * answer: the value to carry in the bid, the evidence behind it, the
 * sensitivity that decides whether it matters, and the sentence to send the
 * client. The matcher in ./localAssistant.ts only decides which entry applies,
 * so an answer can never drift from what is written here and nothing is
 * invented at run time.
 *
 * Rates, tariffs and climatology are public Iraqi data, cited per entry.
 */

export interface FaqSource {
  label: string;
  url: string;
}

export interface SiteFaqEntry {
  id: string;
  title: string;
  /** The question as it should be asked, used for the sidebar buttons. */
  canonical: string;
  /** Headline value to carry in the technical offer. */
  adopt: string;
  /** Match terms, lowercase. Weighted by the matcher. */
  keywords: string[];
  /** Answer paragraphs, rendered in order. */
  body: string[];
  /** Clarification to issue to the client. */
  ask: string;
  sources: FaqSource[];
}

export const SITE_FAQ: SiteFaqEntry[] = [
  {
    id: "electricity",
    title: "1. Unit electricity cost",
    canonical: "What unit electricity cost should the offer carry, and on what basis?",
    adopt: "USD 0.10/kWh at 8,000 h/yr — cross-checked against the 60 IQD/kWh industrial tariff",
    keywords: [
      "electricity",
      "electric",
      "power",
      "tariff",
      "kwh",
      "kw",
      "iqd",
      "energy",
      "generation",
      "feeder",
      "supply",
      "grid",
      "utility",
      "unit",
      "rate",
      "cost",
      "opex",
    ],
    body: [
      "Two prices exist for Iraqi power and they differ by about 2.5 times. The official industrial tariff is a flat 60 IQD/kWh, roughly USD 0.041 at the official rate and USD 0.046 at the market rate, set by the Ministry of Electricity and unchanged for years. It is a subsidised figure: the ministry recovers only a fraction of what supply costs it.",
      "A treatment package inside a refinery battery limit is rarely billed at that tariff. Where the grid cannot guarantee continuity, the owner charges its internal generation or IPP cost, which sits at about USD 0.07 to 0.11/kWh, and the plant carries its own reliability provision on top.",
      "The estimate therefore carries USD 0.10/kWh at 8,000 operating hours. That is inside the generation band and above the tariff, so it is conservative and defensible in a review. The sensitivity is one line: for every 1 MW of connected load, each USD 0.01/kWh is USD 80,000/yr at 8,000 h. If MRC confirms tariff supply, the offer shows a saving rather than arguing the number.",
    ],
    ask: "Confirm the electricity supply point and voltage, the tariff applied to the WWTP (Ministry of Electricity industrial rate at 60 IQD/kWh, or MRC internal generation cost), the guaranteed availability, and whether an uninterrupted supply — dual feeder or standby generator — is provided at the battery limit.",
    sources: [
      { label: "Iraq Energy Monitor — industrial flat 60 IQD/kWh", url: "https://iraqem.com/electricity" },
      { label: "GlobalPetrolPrices — Iraq business 60 IQD ≈ USD 0.040", url: "https://www.globalpetrolprices.com/Iraq/electricity_prices" },
      { label: "Baker Institute — tariff covers ~10 % of cost of supply", url: "https://www.bakerinstitute.org/research/iraqs-electricity-shortage-and-paradox-gas-flaring" },
    ],
  },
  {
    id: "potable-water",
    title: "2. Unit potable water cost",
    canonical: "What unit potable water cost applies, and does it drive the operating cost?",
    adopt: "90–150 IQD/m³ ≈ USD 0.07–0.11/m³ if piped; trucked water is a separate quotation",
    keywords: [
      "potable",
      "water",
      "water cost",
      "m3",
      "cubic",
      "municipal",
      "tanker",
      "trucked",
      "mwd",
      "tariff",
      "unit",
      "rate",
      "cost",
      "make-up",
      "makeup",
      "demin",
      "fresh",
    ],
    body: [
      "The municipal tariff for business and government users is 90 to 150 IQD/m³, about USD 0.07 to 0.11/m³, against a real operating cost of roughly 155 IQD/m³ (USD 0.13) — the tariff is subsidised well below cost.",
      "The rate is not the lever here, the source is. Potable water on this package feeds safety showers and eyewash, reagent and polymer make-up, seal water and the laboratory: on the order of 10 to 20 m³/d. At tariff that is a few hundred dollars a year, invisible in the opex. If the same volume has to be trucked, the local tanker market sets the price at an order of magnitude above tariff, and it becomes worth 20 to 40 times as much.",
      "Keep potable water separate from process and make-up water — filter backwash, membrane cleaning, dilution and any cooling make-up. Those are measured in tens of m³/h and are material, whereas potable demand is not. Mixing the two in one line item is how the operating cost gets understated.",
    ],
    ask: "State whether potable water is drawn from the MWD network at the refinery tie-in or delivered by tanker, with the tie-in point, pressure and analysis. Separately state the source, quality and unit rate for process and make-up water used for backwash, membrane cleaning, reagent dilution and cooling make-up.",
    sources: [
      { label: "JICA 2023, Samawah — business 150 IQD/m³, government 120 IQD/m³", url: "https://openjicareport.jica.go.jp/pdf/12383428.pdf" },
      { label: "JICA 2015 — business 90 IQD/m³, government 60 IQD/m³", url: "https://openjicareport.jica.go.jp/pdf/1000020477.pdf" },
      { label: "World Bank — industrial/government ≈100 IQD/m³, O&M cost 155 IQD/m³", url: "https://documents1.worldbank.org/curated/en/947941487509910477/pdf/ITM00184-P162094-02-19-2017-1487509904633.pdf" },
    ],
  },
  {
    id: "evaporation",
    title: "3. Evaporation rate for pond sizing",
    canonical: "What evaporation rate in mm/yr should the pond be sized on?",
    adopt: "2,300 mm/yr Class A pan × 0.7 pan coefficient = 1.60 m/yr net, after the RFQ's 7 mm/yr rainfall",
    keywords: [
      "evaporation",
      "evaporate",
      "evap",
      "pond",
      "pan",
      "mm",
      "annual",
      "sizing",
      "size",
      "area",
      "hectare",
      "lining",
      "climatology",
      "net",
      "summer",
      "rainfall",
    ],
    body: [
      "The process sheet uses 2,300 mm/yr Class A pan with a 0.7 pan coefficient, giving 1,610 mm of open-water evaporation, less the 7 mm/yr average rainfall the RFQ itself states at section 2, for a net 1.60 m/yr. Pan is not pond, and the coefficient is what converts one to the other.",
      "Regional records bracket that pan figure: Karbala at 2,984 mm/yr, Al-Hilla at 2,268 mm/yr, and Penman open-water estimates for central and southern Iraq of 1,900 to 2,000 mm/yr, with observational studies citing roughly 2,000 mm. So 2,300 mm pan is mid-range, not pessimistic.",
      "Pond area is inversely proportional to net evaporation, so every 100 mm/yr moves the required area by about 6 % — several hectares on this duty. That is why a guessed figure is a commercial risk rather than a technical detail.",
      "Two checks belong with the number. First, sizing on the annual mean understates the summer: August pan is around 450 mm against a 190 mm monthly mean, so a pond that balances annually still swings about 0.25 m of level between the average month and the peak, before inflow is counted, and that swing has to sit inside the operating depth and freeboard above the salt inventory. Second, the rainfall credit is the RFQ's 7 mm/yr; regional climatology is nearer 110 mm/yr, which would shrink the required area by about 6 %. The current basis is therefore conservative, and only worth correcting once real met data arrives.",
    ],
    ask: "Provide the refinery meteorological station Class A pan record — ten years, monthly — or confirm 2,300 mm/yr pan evaporation and the pan coefficient to be applied. State whether the pond is to be sized on annual net evaporation or on the peak-month deficit, and provide the ten-year maximum monthly rainfall.",
    sources: [
      { label: "Iraqi Journal of Science — Karbala 2,984 mm/yr pan, monthly distribution", url: "https://iasj.mohesr.gov.iq/journals/uploads/2025/09/07/36cf39774737e782c2172173b15ce098.pdf" },
      { label: "Baghdad University — Al-Hilla 2,268 mm/yr", url: "https://www.ijs.uobaghdad.edu.iq/index.php/eijs/article/download/7142/2460" },
      { label: "JICA — Penman open-water 1,900–2,000 mm/yr, central/southern Iraq", url: "https://openjicareport.jica.go.jp/pdf/12253860.pdf" },
      { label: "UN-ESCWA — observational estimates ≈2,000 mm/yr", url: "https://www.unescwa.org/sites/default/files/inline-files/2600342E-Fact%20Sheet-Iraq-Web.pdf" },
    ],
  },
  {
    id: "pond-route",
    title: "4. Pond distance and elevation from the package",
    canonical: "What distance and elevation from the WWTP package to the evaporation pond should be priced?",
    adopt: "Client-only data — priced at 500 m route, 10 m net lift, DN250 line, 2 × 100 % transfer pumps",
    keywords: [
      "distance",
      "elevation",
      "pond",
      "route",
      "length",
      "lift",
      "head",
      "level",
      "grade",
      "plot",
      "u9",
      "transfer",
      "pump",
      "piping",
      "layout",
      "far",
      "how far",
      "location",
    ],
    body: [
      "No public source answers this: it comes from the plot plan, and it is the one item on the list that cannot be closed without the client. It sets the reject transfer pump head, the pipe class and length, whether any gravity flow is available, and therefore a large share of the Option 2 mechanical and piping cost.",
      "Three things are needed together, because any one alone is useless: the horizontal route length from the WWTP battery limit to the pond inlet, the finished grade at both ends (the difference, not the absolute levels), and the pond operating and maximum water levels, which define the real static lift.",
      "Until the survey arrives, the offer should price an explicit basis and say so: 500 m route, 10 m net lift, single DN250 line, 2 × 100 % transfer pumps. Beyond about 1 km, or with a significant rise, the transfer system is re-priced — at reject flows in the 100–200 m³/h range, diameter and head both move quickly with distance, and the pump station cost moves with them.",
    ],
    ask: "Provide the plot plan showing the evaporation pond location relative to plot U9, the route length and crossings (roads, racks, live process areas), the finished grade at the WWTP battery limit and at the pond bund, and the pond operating and maximum water levels.",
    sources: [
      { label: "B047-ABG-03-PR-LAY-0001 Rev 4 — plot U9 battery limit", url: "https://kazifier.github.io/WWT/model/" },
    ],
  },
  {
    id: "temperature",
    title: "5. Wastewater minimum and maximum temperature",
    canonical: "What minimum and maximum wastewater temperature should the design use?",
    adopt: "15 °C minimum / 35 °C maximum, 38 °C alarm — but check whether any stream is hotter",
    keywords: [
      "temperature",
      "temp",
      "degree",
      "deg",
      "celsius",
      "hot",
      "cold",
      "winter",
      "summer",
      "thermal",
      "cooling",
      "cooler",
      "influent",
      "stream",
      "nitrification",
    ],
    body: [
      "Design range 15 °C minimum to 35 °C maximum, with a 38 °C alarm. The minimum governs nitrification, which slows with temperature and needs a longer sludge age, so sizing the basins on a warm average is the classic way to miss the ammonia limit in February. The maximum governs aeration and settling: dissolved oxygen saturation falls as water warms, so the same blowers deliver less oxygen exactly when the load peaks.",
      "The literature is consistent with that window. Metcalf and Eddy give 3 to 27 °C as the US mean-annual span but specifically report 30 to 35 °C for Africa and the Middle East; mesophilic activity degrades above 35 °C and collapses around 39 °C, so 35 °C is a real process limit and not a convention.",
      "The question worth asking is not the raw sewage temperature but the per-stream temperatures. A refinery's process drain and CDU stream can arrive well above 40 °C, and if any do, the train needs a trim cooler ahead of the biological stage — a real equipment item to either price or exclude now, not discover at detailed design. Temperature also carries into RO flux correction and into pond evaporation, so the summer peak belongs in the process basis rather than a footnote.",
    ],
    ask: "State the minimum and maximum temperature of each of the four contributing streams (CDU, oil storage, process drain, chemical drain) with summer peak and duration, and the maximum temperature at the WWTP battery limit. State whether any stream can exceed 40 °C and for how long.",
    sources: [
      { label: "Metcalf & Eddy, Wastewater Engineering — 30–35 °C reported for Africa and the Middle East", url: "https://www.abpsoil.com/images/Books/Wastewater_Engineering_Treatment_Resource_Recovery_Metcalf_Eddy_5th.pdf" },
      { label: "Mesophilic operating limit ≈39 °C, activated sludge", url: "https://novascotia.ca/nse/ea/Replacement%20Effluent%20Treatment%20Facility%20Project/focus-report/Appendix%203.1%20-%20Treatment%20Technology%20Specifications.pdf" },
      { label: "Temperature effects on nitrification and biofilm performance", url: "https://link.springer.com/article/10.1007/s13201-020-1171-x" },
    ],
  },
];

/** Compact overview used when the question spans more than one item. */
export const SITE_FAQ_SUMMARY_TITLE = "The five site-data items in one view";

export const TOPIC_LIST_TEXT = [
  "This assistant answers the five RFQ site-data requests on-device — no model, no API key, no network call:",
  "",
  ...SITE_FAQ.map((e) => `${e.title} — ${e.adopt}`),
  "",
  "Ask any of them, or all of them at once. For questions beyond site data, the dossier-grounded model answers if it is configured.",
].join("\n");
