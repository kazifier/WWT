"use client";

import { createElement, useCallback, useEffect, useMemo, useState, type FocusEvent, type KeyboardEvent } from "react";
import { Badge, Card, SectionTitle } from "@/components/ui";
import { CommercialPage } from "@/components/view-mode";
import {
  buildOffer,
  OFFER_FILE_BASE,
  OFFER_STORAGE_KEY,
  type OfferBlock,
  type OfferModel,
} from "@/data/offer";

type Mode = "edit" | "preview";
type EditableTag = "h1" | "h2" | "h3" | "p" | "span";

/**
 * Inline editable text. Updates are committed on blur so the cursor never
 * jumps while typing; Escape leaves the field. In preview mode the element is
 * plain text.
 */
function Editable({
  value,
  onChange,
  edit,
  tag,
  className = "",
}: {
  value: string;
  onChange: (next: string) => void;
  edit: boolean;
  tag: EditableTag;
  className?: string;
}) {
  return createElement(
    tag,
    {
      key: edit ? "edit" : "view",
      className: `${className} ${
        edit
          ? "cursor-text rounded-sm outline-none hover:bg-amber-100/70 focus:bg-amber-100 focus:ring-2 focus:ring-amber-400"
          : ""
      }`,
      contentEditable: edit,
      suppressContentEditableWarning: true,
      spellCheck: false,
      title: edit ? "Click to edit · Esc to finish" : undefined,
      onBlur: (e: FocusEvent<HTMLElement>) => {
        const next = (e.currentTarget.innerText || "")
          .replace(/\u00a0/g, " ")
          .replace(/[ \t]+\n/g, "\n")
          .replace(/\n{3,}/g, "\n\n")
          .trim();
        if (next !== value) onChange(next);
      },
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        if (e.key === "Escape") (e.currentTarget as HTMLElement).blur();
      },
    },
    value,
  );
}

function BlockView({
  b,
  edit,
  onChange,
}: {
  b: OfferBlock;
  edit: boolean;
  onChange: (next: OfferBlock) => void;
}) {
  switch (b.kind) {
    case "pagebreak":
      return (
        <div className="my-8 border-t-2 border-dashed border-slate-300 pt-2 text-center font-sans text-[9px] uppercase tracking-[0.2em] text-slate-400">
          Page break
        </div>
      );
    case "h1":
      return (
        <Editable
          tag="h1"
          edit={edit}
          value={b.text}
          onChange={(text) => onChange({ ...b, text })}
          className="my-4 text-center font-sans text-[22px] font-bold tracking-wide text-[#0f4c5c]"
        />
      );
    case "h2":
      return (
        <Editable
          tag="h2"
          edit={edit}
          value={b.text}
          onChange={(text) => onChange({ ...b, text })}
          className="mb-1.5 mt-6 font-sans text-[15px] font-bold text-slate-900"
        />
      );
    case "h3":
      return (
        <Editable
          tag="h3"
          edit={edit}
          value={b.text}
          onChange={(text) => onChange({ ...b, text })}
          className="mb-1 mt-4 font-sans text-[13px] font-bold text-[#0f4c5c]"
        />
      );
    case "p":
      return (
        <Editable
          tag="p"
          edit={edit}
          value={b.text}
          onChange={(text) => onChange({ ...b, text })}
          className="my-1.5 text-[12.5px] leading-relaxed text-slate-800"
        />
      );
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className="my-2 space-y-1 pl-0">
          {b.items.map((item, i) => (
            <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed text-slate-800">
              <span className="w-4 shrink-0 text-right font-sans text-[11px] text-slate-500">
                {b.ordered ? `${i + 1}.` : "•"}
              </span>
              <Editable
                tag="span"
                edit={edit}
                value={item}
                onChange={(text) => onChange({ ...b, items: b.items.map((x, j) => (j === i ? text : x)) })}
                className="min-w-0 flex-1"
              />
            </li>
          ))}
        </Tag>
      );
    }
    case "table": {
      const raw = b.widths && b.widths.length === b.head.length ? b.widths : b.head.map(() => 1);
      const sum = raw.reduce((a, w) => a + w, 0);
      const setCell = (r: number, c: number, text: string) =>
        onChange({
          ...b,
          rows: b.rows.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === c ? text : x)) : row)),
        });
      return (
        <div className="my-3">
          <table className="w-full table-fixed border-collapse text-[11px]">
            <colgroup>
              {b.head.map((_, i) => (
                <col key={i} style={{ width: `${(raw[i] / sum) * 100}%` }} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {b.head.map((h, c) => (
                  <th
                    key={c}
                    className="border border-slate-300 bg-slate-100 px-2 py-1.5 text-left align-top font-sans text-[10.5px] font-semibold text-slate-800"
                  >
                    <Editable
                      tag="span"
                      edit={edit}
                      value={h}
                      onChange={(text) => onChange({ ...b, head: b.head.map((x, i) => (i === c ? text : x)) })}
                      className="block"
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {b.head.map((_, c) => (
                    <td key={c} className="border border-slate-300 px-2 py-1.5 align-top leading-snug text-slate-800">
                      <Editable
                        tag="span"
                        edit={edit}
                        value={row[c] ?? ""}
                        onChange={(text) => setCell(r, c, text)}
                        className="block"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {b.note !== undefined && (
            <Editable
              tag="p"
              edit={edit}
              value={b.note}
              onChange={(note) => onChange({ ...b, note })}
              className="mt-1.5 text-[10.5px] italic text-slate-500"
            />
          )}
        </div>
      );
    }
  }
}

function readStored(): OfferModel | null {
  try {
    const raw = window.localStorage.getItem(OFFER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OfferModel;
    if (!parsed || !Array.isArray(parsed.blocks) || parsed.blocks.length === 0) return null;
    if (!parsed.meta || typeof parsed.meta.ref !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

function countEdits(a: OfferModel, b: OfferModel): number {
  let n = 0;
  const len = Math.max(a.blocks.length, b.blocks.length);
  for (let i = 0; i < len; i++) {
    const x = a.blocks[i];
    const y = b.blocks[i];
    if (!x || !y || JSON.stringify(x) !== JSON.stringify(y)) n++;
  }
  return n + (JSON.stringify(a.meta) !== JSON.stringify(b.meta) ? 1 : 0);
}

export default function ProposalBody() {
  const initial = useMemo(() => buildOffer(), []);
  const [model, setModel] = useState<OfferModel>(initial);
  const [hydrated, setHydrated] = useState(false);
  const [mode, setMode] = useState<Mode>("preview");
  const [busy, setBusy] = useState<"docx" | "pdf" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [docGen, setDocGen] = useState(0);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const stored = readStored();
    if (stored) {
      setModel(stored);
      setDocGen((g) => g + 1);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      if (JSON.stringify(model) === JSON.stringify(initial)) window.localStorage.removeItem(OFFER_STORAGE_KEY);
      else window.localStorage.setItem(OFFER_STORAGE_KEY, JSON.stringify(model));
    } catch {
      /* storage unavailable — edits stay in memory for this session */
    }
  }, [model, hydrated, initial]);

  const edits = useMemo(() => countEdits(initial, model), [initial, model]);

  const updateBlock = useCallback((next: OfferBlock) => {
    setModel((m) => ({ ...m, blocks: m.blocks.map((b) => (b.id === next.id ? next : b)) }));
    setNote(null);
  }, []);

  const reset = useCallback(() => {
    setModel(initial);
    setDocGen((g) => g + 1);
    setNote("Edits cleared — the document is back to the model values.");
  }, [initial]);

  async function download(kind: "docx" | "pdf") {
    setBusy(kind);
    setError(null);
    setNote(null);
    try {
      const mod = await import("@/lib/offer-export");
      const blob = kind === "docx" ? await mod.buildDocx(model) : mod.buildPdf(model);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${OFFER_FILE_BASE}.${kind}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setNote(`Downloaded ${OFFER_FILE_BASE}.${kind}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not build the document.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <CommercialPage title="Techno-commercial offer — editable draft">
      <div className="space-y-4">
        <SectionTitle eyebrow="Section 12" title="Techno-commercial offer — editable draft and preview">
          The offer keeps the Ramsis sample layout — cover letter, Technical Proposal and Commercial Proposal —
          and takes the depth and section order of the Technomak technical proposal: per-unit process sections
          with design data, site conditions, codes, mechanical basis, control, electrical, piping, civil,
          quality, scope, exclusions and annexures. Section numbers, text and commercial terms are Ramsis. The
          design data and the Pricing Schedule are filled from the calculation model, so they move with the cost
          model. Edit any heading, paragraph, list item or table cell, preview the result, then download it as
          DOCX or PDF. Edits are kept in this browser only; the original values stay one click away.
        </SectionTitle>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="violet">{model.meta.ref}</Badge>
          <Badge tone="slate">RFQ {model.meta.rfq}</Badge>
          <Badge tone={edits > 0 ? "amber" : "green"}>
            {edits > 0 ? `${edits} edited block${edits === 1 ? "" : "s"}` : "Model values"}
          </Badge>
          <Badge tone="slate">DOCX + PDF</Badge>
        </div>

        <Card className="p-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded border border-line bg-ink-900 p-0.5" role="group" aria-label="Document mode">
              {(
                [
                  { id: "edit" as Mode, label: "Edit content" },
                  { id: "preview" as Mode, label: "Preview" },
                ]
              ).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={mode === o.id}
                  onClick={() => setMode(o.id)}
                  className={`rounded px-2.5 py-[4px] text-[11px] font-semibold transition-colors ${
                    mode === o.id ? "bg-teal-500/20 text-teal-200" : "text-mist-400 hover:text-mist-200"
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => download("docx")}
              disabled={busy !== null}
              className="rounded border border-teal-500/50 bg-teal-500/15 px-3 py-[5px] text-[11px] font-semibold text-teal-200 disabled:opacity-50"
            >
              {busy === "docx" ? "Building DOCX…" : "Download DOCX"}
            </button>
            <button
              type="button"
              onClick={() => download("pdf")}
              disabled={busy !== null}
              className="rounded border border-teal-500/50 bg-teal-500/15 px-3 py-[5px] text-[11px] font-semibold text-teal-200 disabled:opacity-50"
            >
              {busy === "pdf" ? "Building PDF…" : "Download PDF"}
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={edits === 0}
              className="rounded border border-line px-3 py-[5px] text-[11px] font-medium text-mist-300 hover:text-mist-100 disabled:opacity-40"
            >
              Reset edits
            </button>
            <span className="ml-auto text-[10.5px] text-mist-400">
              {error ? (
                <span className="text-rust">{error}</span>
              ) : note ? (
                <span className="text-teal-300">{note}</span>
              ) : mode === "edit" ? (
                "Click a text block to edit it · Esc or click away to commit"
              ) : (
                "Read-only preview · switch to Edit content to change the text"
              )}
            </span>
          </div>
        </Card>

        {/* ------------------------------------------------ */}
        {/* A4-like paper preview / editor                    */}
        {/* ------------------------------------------------ */}
        <div className="overflow-x-auto pb-4">
          <article
            key={docGen}
            className="mx-auto w-full min-w-[640px] max-w-[860px] rounded bg-white px-8 py-10 font-serif text-slate-900 shadow-2xl sm:px-12"
          >
            <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-slate-300 pb-2 font-sans text-[9px] uppercase tracking-[0.08em] text-slate-500">
              <span>RAMSIS ENGINEERING · Techno-Commercial Offer · WWT Package, Diwaniya Refinery</span>
              <span className="whitespace-nowrap">
                {model.meta.ref} · {model.meta.date}
              </span>
            </div>

            {model.blocks.map((b) => (
              <BlockView key={b.id} b={b} edit={mode === "edit"} onChange={updateBlock} />
            ))}

            <div className="mt-8 flex items-baseline justify-between gap-4 border-t border-slate-300 pt-2 font-sans text-[9px] text-slate-500">
              <span>Confidential — prepared for Al Barham Group / MRC</span>
              <span>
                {model.meta.revision} · {model.meta.date}
              </span>
            </div>
          </article>
        </div>

        <p className="text-[10px] leading-relaxed text-mist-400">
          The DOCX and PDF are generated in the browser from the text shown above, including your edits. Prices
          are the AACE Class 4 option estimates and stay in this internal view. Placeholders in brackets — addressee
          name and position, delivery period in weeks — are left for you to complete before issue.
        </p>
      </div>
    </CommercialPage>
  );
}
