"use client";

import { useEffect, useRef, useState } from "react";
import { Card, SectionTitle, Badge, Callout } from "@/components/ui";
import { SITE_FAQ, type SiteFaqEntry } from "@/lib/siteDataFaq";

interface Msg {
  role: "user" | "model";
  text: string;
}

/** Questions that need the dossier-grounded model, not a fixed answer. */
const starters = [
  "Why does Option 1 fail the river discharge limits, and what would fix it?",
  "Which items can RAMSIS manufacture and what must be bought, and why?",
  "What is the RO recovery limited by?",
  "Which documents conflict on the design ambient temperature and seismic basis?",
];

const OFFLINE_NOTE =
  "The chat model is not configured in this deployment. The five site-data answers are in the reviewed cards above; they need no key or model. For open questions over the dossier, add GEMINI_API_KEY as a server-side secret and restart the app. The static GitHub Pages mirror has no server, so the chat is off there.";

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("ok");
        } catch {
          setState("fail");
        }
        window.setTimeout(() => setState("idle"), 2000);
      }}
      className={`rounded border px-2 py-[3px] text-[10px] font-semibold transition-colors ${
        state === "fail"
          ? "border-rust/40 text-rust"
          : state === "ok"
            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
            : "border-amber-l/40 text-amber-l hover:border-amber-l"
      }`}
    >
      {state === "ok" ? "Copied" : state === "fail" ? "Copy failed" : "Copy clarification"}
    </button>
  );
}

function SiteAnswerCard({ entry, index }: { entry: SiteFaqEntry; index: number }) {
  const heading = entry.title.replace(/^\d+\.\s*/, "");
  return (
    <div id={entry.id} className="scroll-mt-36">
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="teal">Answer {index + 1}</Badge>
          <h3 className="text-[13px] font-semibold text-mist-100">{heading}</h3>
        </div>

        <div className="mt-2 rounded border border-teal-500/25 bg-teal-500/10 px-3 py-2">
          <div className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-teal-400">
            Adopt in the offer
          </div>
          <div className="mt-0.5 text-[12px] font-medium leading-relaxed text-mist-100">{entry.adopt}</div>
        </div>

        <div className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-mist-300">
          {entry.body.map((paragraph) => (
            <p key={paragraph.slice(0, 48)}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-3 rounded border border-line bg-ink-900/50 px-3 py-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-amber-l">
              Clarification to send the client
            </span>
            <CopyButton text={entry.ask} />
          </div>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-mist-300">{entry.ask}</p>
        </div>

        <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[10px] text-mist-400">
          <span className="text-[9.5px] font-semibold uppercase tracking-[0.14em]">Sources</span>
          {entry.sources.map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="text-teal-300 underline decoration-teal-500/40 underline-offset-2 hover:text-teal-200"
            >
              {s.label}
            </a>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [config, setConfig] = useState<{ configured: boolean; model: string } | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/ai/chat")
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => setConfig({ configured: false, model: "gemini-2.5-flash" }));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const notConfigured = config !== null && !config.configured;

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    setError(null);
    setInput("");
    const next: Msg[] = [...messages, { role: "user", text: question }];
    setMessages(next);

    if (notConfigured) {
      setMessages([...next, { role: "model", text: OFFLINE_NOTE }]);
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      let data: { text?: string; error?: string } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }
      if (!res.ok || !data) {
        setMessages([...next, { role: "model", text: OFFLINE_NOTE }]);
      } else {
        setMessages([...next, { role: "model", text: data.text ?? OFFLINE_NOTE }]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <SectionTitle eyebrow="Section 9" title="AI assistant">
        Two separate things on one page. First the five RFQ site-data answers — fixed, reviewed text in five cards,
        no model and no key. Below them the dossier-grounded assistant for open questions: it receives the blended
        inlet analysis, every calculation result, the equipment register, vendor rules and the estimate. Each
        answer card has its own link: <span className="font-mono text-mist-300">#electricity</span>,{" "}
        <span className="font-mono text-mist-300">#potable-water</span>,{" "}
        <span className="font-mono text-mist-300">#evaporation</span>,{" "}
        <span className="font-mono text-mist-300">#pond-route</span>,{" "}
        <span className="font-mono text-mist-300">#temperature</span>.
      </SectionTitle>

      {/* ---------------------------------------------------------------- */}
      {/* 1 · Site data — reviewed answers, no model                        */}
      {/* ---------------------------------------------------------------- */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[13.5px] font-semibold text-mist-100">Part A · Site data — five reviewed answers</h2>
          <Badge tone="green">Fixed text · no model</Badge>
          <Badge tone="slate">Printable · linkable</Badge>
        </div>
        <p className="max-w-4xl text-[11.5px] leading-relaxed text-mist-400">
          These are the five site data requests from the RFQ. Each card states the value to adopt in the offer, the
          evidence behind it, the sensitivity that shows whether it matters, and the clarification to send the
          client. The text is reviewed and does not change at run time.
        </p>

        <div className="space-y-3">
          {SITE_FAQ.map((entry, i) => (
            <SiteAnswerCard key={entry.id} entry={entry} index={i} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* 2 · Open questions — dossier-grounded model                       */}
      {/* ---------------------------------------------------------------- */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[13.5px] font-semibold text-mist-100">Part B · Ask the dossier assistant</h2>
          <Badge tone={config?.configured ? "green" : "amber"}>
            {config ? (config.configured ? `Live · ${config.model}` : "Not configured") : "Checking…"}
          </Badge>
          <Badge tone="slate">Transcript kept in the browser session</Badge>
        </div>
        <p className="max-w-4xl text-[11.5px] leading-relaxed text-mist-400">
          Open questions over the dossier go to the server-side model. Its answers are generated, not reviewed —
          check any figure against the calculation sheet or the register before you use it in a document.
        </p>

        {notConfigured && (
          <Callout title="Chat model not configured in this deployment" tone="amber">
            The five site-data answers above work without a key. For open dossier questions, add{" "}
            <span className="font-mono text-mist-300">GEMINI_API_KEY</span> as a server-side secret (never with a{" "}
            <span className="font-mono">NEXT_PUBLIC_</span> prefix, which would expose it to the browser) and restart
            the app. The static mirror on GitHub Pages has no server, so only Part A is available there.
          </Callout>
        )}

        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <Card className="flex h-[520px] flex-col overflow-hidden">
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.length === 0 && (
                <div className="rounded border border-line/70 bg-ink-900/40 p-4">
                  <div className="text-[12px] font-semibold text-mist-200">Ask the model about the package</div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-mist-400">
                    {notConfigured
                      ? OFFLINE_NOTE
                      : "Useful things to ask: why a size came out where it did, what a clause requires, which vendor to propose for an unlisted item, or to draft a clarification in issue-ready form. Site-data questions are answered in Part A above — no model is called for them."}
                  </p>
                </div>
              )}

              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className={`max-w-[86%] whitespace-pre-wrap rounded-lg px-3.5 py-2.5 text-[12px] leading-relaxed ${
                      m.role === "user"
                        ? "bg-teal-500/15 text-mist-200"
                        : "border border-line bg-ink-900/70 text-mist-300"
                    }`}
                  >
                    {m.role === "model" && (
                      <div className="mb-1 text-[9.5px] uppercase tracking-[0.14em] text-teal-400">
                        Assistant · generated from the dossier
                      </div>
                    )}
                    {m.text}
                  </div>
                </div>
              ))}

              {busy && (
                <div className="flex justify-start">
                  <div className="rounded-lg border border-line bg-ink-900/70 px-3.5 py-2.5 text-[12px] text-mist-400">
                    Reading the dossier…
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded border border-rust/40 bg-rust/10 px-3 py-2 text-[11.5px] text-rust">{error}</div>
              )}
              <div ref={endRef} />
            </div>

            <div className="border-t border-line p-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
                className="flex gap-2"
              >
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send(input);
                    }
                  }}
                  rows={2}
                  placeholder={
                    notConfigured
                      ? "Chat model not configured — see the note above"
                      : "Ask about a calculation, a clause, a vendor or the estimate…"
                  }
                  className="flex-1 resize-none rounded border border-ink-600 bg-ink-850 px-2.5 py-2 text-[12px] text-mist-200 placeholder:text-mist-400/60 focus:border-teal-500/60 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy || !input.trim()}
                  className="self-stretch rounded bg-teal-500 px-4 text-[12px] font-semibold text-ink-950 disabled:cursor-not-allowed disabled:bg-ink-700 disabled:text-mist-400"
                >
                  Send
                </button>
              </form>
              <div className="mt-1.5 flex items-center justify-between text-[10px] text-mist-400">
                <span>Enter to send · Shift+Enter for a new line</span>
                {messages.length > 0 && (
                  <button onClick={() => setMessages([])} className="hover:text-mist-200">
                    Clear conversation
                  </button>
                )}
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            <Card className="p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">
                Jump to a site-data answer
              </div>
              <div className="mt-2 space-y-1.5">
                {SITE_FAQ.map((e) => (
                  <a
                    key={e.id}
                    href={`#${e.id}`}
                    className="block rounded border border-line/70 bg-ink-900/40 px-2.5 py-1.5 text-[11px] leading-snug text-mist-300 transition-colors hover:border-teal-500/40 hover:text-mist-200"
                  >
                    {e.title}
                  </a>
                ))}
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-mist-400">
                These cards are the complete site-data reference. No question is typed for them.
              </p>
            </Card>

            <Card className="p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">
                Starters for the model
              </div>
              <div className="mt-2 space-y-1.5">
                {starters.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    disabled={busy}
                    className="w-full rounded border border-line/70 bg-ink-900/40 px-2.5 py-1.5 text-left text-[11px] leading-snug text-mist-300 transition-colors hover:border-teal-500/40 hover:text-mist-200 disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Card>

            <Card className="p-3.5">
              <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-mist-400">Grounding</div>
              <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-mist-400">
                <li>RFQ {`2024B047-MR-0022 Rev B`} — scope, inlet, outlet limits, technical requirements</li>
                <li>BOD-0001 Rev 1 and BOD-0002 Rev 0 — mechanical design basis</li>
                <li>B047-ABG-03-PR-LAY-0001 Rev 4 — hazardous area classification</li>
                <li>MRC approved vendor list R1 — governing status and vendor names</li>
                <li>All calculation sheets and the full equipment register</li>
                <li>The cost model and its stated assumptions</li>
              </ul>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
