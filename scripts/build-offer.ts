/**
 * Write the editable Techno-Commercial Offer to deliverables/ as DOCX and PDF.
 * Uses the same model and builders as the /proposal page, so the files match
 * the site document.
 *
 * Run: npm run build:offer
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildOffer, OFFER_FILE_BASE } from "@/data/offer";
import { buildDocx, buildPdf } from "@/lib/offer-export";

async function main() {
  const out = join(process.cwd(), "deliverables");
  mkdirSync(out, { recursive: true });
  const model = buildOffer();
  const docx = await buildDocx(model);
  const pdf = buildPdf(model);
  const docxBytes = Buffer.from(await docx.arrayBuffer());
  const pdfBytes = Buffer.from(await pdf.arrayBuffer());
  const docxPath = join(out, `${OFFER_FILE_BASE}.docx`);
  const pdfPath = join(out, `${OFFER_FILE_BASE}.pdf`);
  writeFileSync(docxPath, docxBytes);
  writeFileSync(pdfPath, pdfBytes);
  console.log(`Offer model: ${model.blocks.length} blocks, ${model.meta.ref}`);
  console.log(`DOCX: ${docxPath} (${(docxBytes.length / 1024).toFixed(1)} kB)`);
  console.log(`PDF:  ${pdfPath} (${(pdfBytes.length / 1024).toFixed(1)} kB)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
