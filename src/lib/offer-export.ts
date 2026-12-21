/**
 * Export the editable offer model to DOCX (docx) and PDF (jsPDF).
 *
 * Both builders return a Blob so the same code runs in the browser (download
 * button on /proposal) and in Node (scripts/build-offer.ts writes the files
 * under deliverables/). The layout is deliberately simple: A4, running header
 * and footer, heading hierarchy, bulleted / numbered lists and bordered tables.
 */
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  PageBreak,
  PageNumber,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TabStopType,
  TextRun,
  WidthType,
} from "docx";
import { jsPDF } from "jspdf";
import type { OfferBlock, OfferModel } from "@/data/offer";

/* ------------------------------------------------------------------ */
/* shared                                                              */
/* ------------------------------------------------------------------ */
const INK = "1F2A37";
const ACCENT = "0F4C5C";
const MUTED = "5B6770";
const RULE = "C8D0D6";
const HEADER_FILL = "E8EDF2";
const BODY_FONT = "Times New Roman";
const HEAD_FONT = "Arial";
const RUNNING_HEAD = "RAMSIS ENGINEERING  |  Techno-Commercial Offer  |  WWT Package, Diwaniya Refinery";
const RUNNING_FOOT = "Confidential — prepared for Al Barham Group / MRC";

/* ------------------------------------------------------------------ */
/* DOCX                                                                */
/* ------------------------------------------------------------------ */
const A4_W = 11906; // twips
const A4_H = 16838;
const MARGIN = 1134; // 20 mm
const CONTENT_W = A4_W - 2 * MARGIN;

function dxHeader(meta: OfferModel["meta"]): Header {
  return new Header({
    children: [
      new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 4 } },
        tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
        children: [
          new TextRun({ text: RUNNING_HEAD, font: HEAD_FONT, size: 15, color: MUTED }),
          new TextRun({ text: `\t${meta.ref}  |  ${meta.date}`, font: HEAD_FONT, size: 15, color: MUTED }),
        ],
      }),
    ],
  });
}

function dxFooter(): Footer {
  return new Footer({
    children: [
      new Paragraph({
        border: { top: { style: BorderStyle.SINGLE, size: 4, color: RULE, space: 4 } },
        tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
        children: [
          new TextRun({ text: RUNNING_FOOT, font: HEAD_FONT, size: 15, color: MUTED }),
          new TextRun({ text: "\tPage ", font: HEAD_FONT, size: 15, color: MUTED }),
          new TextRun({ children: [PageNumber.CURRENT], font: HEAD_FONT, size: 15, color: MUTED }),
          new TextRun({ text: " of ", font: HEAD_FONT, size: 15, color: MUTED }),
          new TextRun({ children: [PageNumber.TOTAL_PAGES], font: HEAD_FONT, size: 15, color: MUTED }),
        ],
      }),
    ],
  });
}

function dxBlock(b: OfferBlock): (Paragraph | Table)[] {
  switch (b.kind) {
    case "pagebreak":
      return [new Paragraph({ children: [new PageBreak()] })];
    case "h1":
      return [
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 260 },
          children: [new TextRun({ text: b.text, font: HEAD_FONT, size: 32, bold: true, color: ACCENT })],
        }),
      ];
    case "h2":
      return [
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 300, after: 120 },
          children: [new TextRun({ text: b.text, font: HEAD_FONT, size: 24, bold: true, color: INK })],
        }),
      ];
    case "h3":
      return [
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 200, after: 80 },
          children: [new TextRun({ text: b.text, font: HEAD_FONT, size: 21, bold: true, color: ACCENT })],
        }),
      ];
    case "p":
      return [
        new Paragraph({
          spacing: { after: 130, line: 276 },
          children: [new TextRun({ text: b.text, font: BODY_FONT, size: 21, color: INK })],
        }),
      ];
    case "list":
      return b.items.map(
        (item, i) =>
          new Paragraph({
            spacing: { after: 50, line: 264 },
            indent: { left: 420, hanging: 240 },
            children: [
              new TextRun({
                text: `${b.ordered ? `${i + 1}.` : "•"}\t${item}`,
                font: BODY_FONT,
                size: 21,
                color: INK,
              }),
            ],
          }),
      );
    case "table": {
      const weights = b.widths && b.widths.length === b.head.length ? b.widths : b.head.map(() => 1);
      const sum = weights.reduce((a, w) => a + w, 0);
      const colTwips = weights.map((w) => Math.round((CONTENT_W * w) / sum));
      const border = { style: BorderStyle.SINGLE, size: 4, color: RULE };
      const cell = (text: string, col: number, bold: boolean) =>
        new TableCell({
          width: { size: colTwips[col], type: WidthType.DXA },
          margins: { top: 60, bottom: 60, left: 90, right: 90 },
          shading: bold ? { fill: HEADER_FILL, type: "clear", color: "auto" } : undefined,
          children: [
            new Paragraph({
              spacing: { after: 0, line: 250 },
              children: [
                new TextRun({
                  text,
                  font: bold ? HEAD_FONT : BODY_FONT,
                  size: bold ? 16 : 18,
                  bold,
                  color: INK,
                }),
              ],
            }),
          ],
        });
      const rows = [
        new TableRow({
          tableHeader: true,
          children: b.head.map((h, c) => cell(h, c, true)),
        }),
        ...b.rows.map(
          (r) =>
            new TableRow({
              children: b.head.map((_, c) => cell(r[c] ?? "", c, false)),
            }),
        ),
      ];
      const out: (Paragraph | Table)[] = [
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          columnWidths: colTwips,
          borders: {
            top: border,
            bottom: border,
            left: border,
            right: border,
            insideHorizontal: border,
            insideVertical: border,
          },
          rows,
        }),
        new Paragraph({ spacing: { after: 60 }, children: [] }),
      ];
      if (b.note) {
        out.push(
          new Paragraph({
            spacing: { after: 140, line: 240 },
            children: [new TextRun({ text: b.note, font: BODY_FONT, size: 17, italics: true, color: MUTED })],
          }),
        );
      }
      return out;
    }
  }
}

export async function buildDocx(model: OfferModel): Promise<Blob> {
  const children = model.blocks.flatMap(dxBlock);
  const doc = new Document({
    creator: "RAMSIS Engineering",
    title: `${model.meta.title} — ${model.meta.ref}`,
    description: `Techno-Commercial Offer, RFQ ${model.meta.rfq}`,
    styles: {
      default: {
        document: {
          run: { font: BODY_FONT, size: 21, color: INK },
          paragraph: { spacing: { after: 120, line: 276 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: A4_W, height: A4_H },
            margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN, header: 567, footer: 567 },
          },
        },
        headers: { default: dxHeader(model.meta) },
        footers: { default: dxFooter() },
        children,
      },
    ],
  });
  return Packer.toBlob(doc);
}

/* ------------------------------------------------------------------ */
/* PDF                                                                 */
/* ------------------------------------------------------------------ */
const hex = (h: string): [number, number, number] => [
  parseInt(h.slice(0, 2), 16),
  parseInt(h.slice(2, 4), 16),
  parseInt(h.slice(4, 6), 16),
];

export function buildPdf(model: OfferModel): Blob {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 54;
  const CW = W - 2 * M;
  const TOP = 68;
  const BOTTOM = H - 58;
  let y = TOP;

  const body = (size = 10.5, style: "normal" | "bold" | "italic" = "normal") => {
    doc.setFont("times", style);
    doc.setFontSize(size);
    doc.setTextColor(...hex(INK));
  };
  const head = (size: number, color = ACCENT) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(size);
    doc.setTextColor(...hex(color));
  };
  const newPage = () => {
    doc.addPage();
    y = TOP;
  };
  const need = (h: number) => {
    if (y + h > BOTTOM) newPage();
  };
  // jsPDF core fonts use WinAnsi; map the few symbols outside it so edits
  // typed in the browser cannot break the PDF.
  const pdfSafe = (text: string): string => {
    let out = "";
    for (const ch of text) {
      const c = ch.codePointAt(0)!;
      if (ch === "≤") out += "max. ";
      else if (ch === "≥") out += "min. ";
      else if (ch === "≈") out += "about ";
      else if (ch === "→") out += "->";
      else if (ch === "−" || ch === "–") out += "-";
      else if (ch === "—") out += " - ";
      else if ("₀₁₂₃₄₅₆₇₈₉".includes(ch)) out += String("₀₁₂₃₄₅₆₇₈₉".indexOf(ch));
      else if ("⁰¹²³⁴⁵⁶⁷⁸⁹".includes(ch)) out += String("⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(ch));
      else if (ch === "⁻") out += "-";
      else if (ch === "⁺") out += "+";
      else if (ch === "²") out += "2";
      else if (ch === "³") out += "3";
      else if (c <= 0x7e || (c >= 0xa0 && c <= 0xff)) out += ch;
      else out += "?";
    }
    return out;
  };
  const wrap = (text: string, width: number): string[] =>
    doc.splitTextToSize(pdfSafe(text), width) as string[];

  const drawTable = (headRow: string[], rows: string[][], widths?: number[], note?: string) => {
    const cols = headRow.length;
    const raw = widths && widths.length === cols ? widths : headRow.map(() => 1);
    const sum = raw.reduce((a, w) => a + w, 0);
    const xs = [M];
    for (let i = 0; i < cols; i++) xs.push(xs[i] + (CW * raw[i]) / sum);
    const pad = 4.5;
    const size = 8.8;
    const lead = size + 2.7;

    const measure = (cells: string[], bold: boolean) => {
      doc.setFont("times", bold ? "bold" : "normal");
      doc.setFontSize(size);
      const lines = cells.map((c, i) => wrap(String(c ?? ""), xs[i + 1] - xs[i] - 2 * pad));
      const n = Math.max(1, ...lines.map((l) => l.length));
      return { lines, h: n * lead + 2 * pad };
    };
    const drawRow = (cells: string[], bold: boolean, fill?: string) => {
      const { lines, h } = measure(cells, bold);
      if (fill) {
        doc.setFillColor(...hex(fill));
        doc.rect(M, y, CW, h, "F");
      }
      doc.setDrawColor(190, 200, 208);
      doc.setLineWidth(0.5);
      doc.rect(M, y, CW, h);
      for (let i = 1; i < cols; i++) doc.line(xs[i], y, xs[i], y + h);
      doc.setFont("times", bold ? "bold" : "normal");
      doc.setFontSize(size);
      doc.setTextColor(...hex(INK));
      lines.forEach((ln, ci) => {
        ln.forEach((line, li) => {
          doc.text(line, xs[ci] + pad, y + pad + size * 0.9 + li * lead);
        });
      });
      y += h;
    };

    need(60);
    drawRow(headRow, true, HEADER_FILL);
    for (const r of rows) {
      const { h } = measure(r, false);
      if (y + h > BOTTOM) {
        newPage();
        drawRow(headRow, true, HEADER_FILL);
      }
      drawRow(r, false);
    }
    if (note) {
      y += 5;
      body(8.5, "italic");
      doc.setTextColor(...hex(MUTED));
      for (const line of wrap(note, CW)) {
        need(12);
        doc.text(line, M, y + 8);
        y += 11.5;
      }
    }
    y += 8;
  };

  for (const b of model.blocks) {
    switch (b.kind) {
      case "pagebreak":
        newPage();
        break;
      case "h1": {
        if (y > TOP + 5) newPage();
        head(17);
        for (const line of wrap(b.text, CW)) {
          need(24);
          doc.text(line, W / 2, y + 17, { align: "center" });
          y += 23;
        }
        y += 8;
        break;
      }
      case "h2": {
        need(50);
        y += 12;
        head(12.5, INK);
        for (const line of wrap(b.text, CW)) {
          need(18);
          doc.text(line, M, y + 12);
          y += 15.5;
        }
        y += 5;
        break;
      }
      case "h3": {
        need(40);
        y += 7;
        head(10.8, ACCENT);
        for (const line of wrap(b.text, CW)) {
          need(16);
          doc.text(line, M, y + 10);
          y += 13.5;
        }
        y += 4;
        break;
      }
      case "p": {
        body(10.5);
        for (const line of wrap(b.text, CW)) {
          need(15);
          doc.text(line, M, y + 10.5);
          y += 14;
        }
        y += 5;
        break;
      }
      case "list": {
        b.items.forEach((item, i) => {
          const prefix = b.ordered ? `${i + 1}.` : "•";
          const lines = wrap(item, CW - 20);
          need(15);
          body(10.5);
          doc.text(prefix, M + (b.ordered ? 0 : 3), y + 10.5);
          for (const line of lines) {
            if (y + 14 > BOTTOM) newPage();
            doc.text(line, M + 20, y + 10.5);
            y += 14;
          }
          y += 1.5;
        });
        y += 5;
        break;
      }
      case "table":
        drawTable(b.head, b.rows, b.widths, b.note);
        break;
    }
  }

  /* running header and footer on every page */
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(...hex(MUTED));
    doc.text(pdfSafe(RUNNING_HEAD), M, 36);
    doc.text(pdfSafe(`${model.meta.ref}  |  ${model.meta.date}`), W - M, 36, { align: "right" });
    doc.setDrawColor(...hex(RULE));
    doc.setLineWidth(0.5);
    doc.line(M, 42, W - M, 42);
    doc.line(M, H - 44, W - M, H - 44);
    doc.text(pdfSafe(RUNNING_FOOT), M, H - 32);
    doc.text(`Page ${i} of ${pages}`, W - M, H - 32, { align: "right" });
  }

  return doc.output("blob");
}
